import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';

const driver=readFileSync(new URL('./v139-coordinated-release.mjs',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const web='alpine-eye-security-v135',backend='alpine-eye-security-api-v135';
const previous={[web]:'5f0bae9f-a38c-4b3e-b8b1-8da155a74423',[backend]:'faeaad70-ad4f-49d1-a80d-2bf8cbcdb679'};
const next={[web]:'11111111-1111-4111-8111-111111111111',[backend]:'22222222-2222-4222-8222-222222222222'};
const issuer='https://fixture.cloudflareaccess.com';
function fixture({failWeb=false,noAI=false,missingProtection=false,analyticsDenied=false,bootstrap=false,providerStatus=200,unexpectedBinding=false}={}){
  const active={...previous},mutations=[],notices=[],files=new Map(),probes=[];
  const approvedTestKey='sk-fixture-only';
  const plain=(name,text)=>({name,type:'plain_text',text});
  const bindings={
    [web]: [{name:'INTELLIGENCE',type:'service',service:backend},{name:'ALPINE_REPORT_STORAGE_KEYS',type:'secret_text'},plain('ALPINE_ACCOUNT_REPORT_STORAGE','true')],
    [backend]: [{name:'DB',type:'d1',id:'33333333-3333-4333-8333-333333333333'},
      plain('ACCESS_ISSUER',issuer),plain('ACCESS_AUDIENCE','test-audience'),plain('V135_STAGING','true')]
  };
  if(!noAI)bindings[backend].push({name:'OPENAI_API_KEY',type:'secret_text'},plain('OPENAI_MODEL','fixture'));
  const execFileSync=(_command,args,options)=>{
    if(args.at(-1)==='paths')return JSON.stringify(Array.from({length:27},(_,n)=>({path_pattern:'/asset-'+n})));
    const name=options.cwd==='web'?web:backend;
    assert.equal(options.env.ALPINE_EYE_OPENAI_API_KEY,undefined);
    if(name===backend&&bootstrap){
      const path=args[args.indexOf('--secrets-file')+1];
      assert.equal(path,'wrangler.paired-release.generated.secrets.json');
      assert.equal(files.get(options.cwd+'/'+path)?.value,JSON.stringify({OPENAI_API_KEY:approvedTestKey}));
      assert.equal(files.get(options.cwd+'/'+path)?.mode,0o600);
    }else assert.ok(!args.includes('--secrets-file'));
    mutations.push('upload:'+name);
    return 'Worker Version ID: '+next[name]+'\n';
  };
  const ok=result=>Response.json({success:true,result});
  async function fetch(input,options){
    const url=new URL(input);
    if(url.hostname==='api.openai.com'){
      assert.equal(url.pathname,'/v1/responses');
      assert.equal(options.headers.Authorization,'Bearer '+approvedTestKey);
      const body=JSON.parse(options.body);
      assert.equal(body.store,false);
      assert.equal(body.model,'gpt-5-mini');
      probes.push(body);
      return providerStatus===200
        ? Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'OK'}]}]})
        : new Response(null,{status:providerStatus});
    }
    if(url.hostname==='security.alpine-eye.com')return missingProtection?new Response(null):Response.redirect(issuer+'/login');
    const suffix=url.pathname.split('/accounts/'+('a'.repeat(32)))[1];
    if(suffix.startsWith('/access/apps'))return ok([{domain:'security.alpine-eye.com',aud:'test-audience'}]);
    if(suffix.startsWith('/rum/'))return analyticsDenied?new Response(null,{status:403}):ok([]);
    const [,name,operation,id]=suffix.match(/^\/workers\/scripts\/([^/]+)\/([^/]+)(?:\/(.+))?$/);
    if(operation==='subdomain')return ok({enabled:false,previews_enabled:false});
    if(operation==='schedules')return ok({schedules:[]});
    if(operation==='versions'){
      const additions=name===backend&&id===next[backend]&&bootstrap
        ? [{name:'OPENAI_API_KEY',type:'secret_text'},plain('OPENAI_MODEL','gpt-5-mini'),
          ...(unexpectedBinding?[plain('UNREVIEWED','true')]:[])] : [];
      return ok({id,annotations:{'workers/tag':'alpine-v139-paired-'+(name===web?'web':'backend')+'-1-1'},
        resources:{bindings:[...bindings[name],...additions],script_runtime:{compatibility_date:'2026-12-01',compatibility_flags:['nodejs_compat']}}});
    }
    assert.equal(operation,'deployments');
    if(options.method==='POST'){
      const proposed=JSON.parse(options.body).versions[0].version_id;
      mutations.push('activate:'+name+':'+proposed);
      active[name]=proposed;
      if(failWeb&&name===web&&proposed===next[web])return new Response(null,{status:503});
    }
    return ok({deployments:[{versions:[{version_id:active[name],percentage:100}]}]});
  }
  const run=()=>runInNewContext('(async()=>{'+driver+'})()',{
    process:{execPath:'fixture',env:{GITHUB_REF:'refs/heads/v135-deployment-automation',GITHUB_RUN_ID:'1',
      GITHUB_RUN_ATTEMPT:'1',CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_API_TOKEN:'fixture',ACCESS_ISSUER:issuer,
      ...(bootstrap&&{ALPINE_EYE_OPENAI_API_KEY:approvedTestKey})}},
    execFileSync,writeFileSync:(path,value,options)=>files.set(path,{value,mode:options.mode}),rmSync:path=>files.delete(path),fetch,URL,AbortSignal,console:{log:value=>notices.push(value)}
  });
  return {run,active,mutations,notices,files,probes};
}

test('one operation uploads both versions, switches backend first and leaves a denied analytics inventory unverified',async()=>{
  const f=fixture({analyticsDenied:true});
  await f.run();
  assert.deepEqual(f.active,next);
  assert.deepEqual(f.mutations,['upload:'+backend,'upload:'+web,'activate:'+backend+':'+next[backend],'activate:'+web+':'+next[web]]);
  assert.ok(f.notices.some(notice=>notice.includes('HTTP 403 on analytics inventory')));
});
test('web activation with an ambiguous HTTP failure rolls web and backend back in reverse order',async()=>{
  const f=fixture({failWeb:true});
  await assert.rejects(f.run,/HTTP 503/);
  assert.deepEqual(f.active,previous);
  assert.deepEqual(f.mutations.slice(-2),['activate:'+web+':'+previous[web],'activate:'+backend+':'+previous[backend]]);
});
test('missing AI or an anonymous path outside Access prevent all uploads and activations',async()=>{
  for(const option of ['noAI','missingProtection']){
    const f=fixture({[option]:true});
    await assert.rejects(f.run);
    assert.deepEqual(f.mutations,[]);
  }
});


test('an absent credential and model can be added only to the verified backend candidate',async()=>{
  const f=fixture({noAI:true,bootstrap:true});
  await f.run();
  assert.deepEqual(f.active,next);
  assert.equal(f.probes.length,1);
  assert.equal(f.files.size,0);
  assert.ok(!f.notices.some(line=>line.includes('sk-fixture-only')));
});
test('invalid OpenAI authentication prevents all Cloudflare uploads',async()=>{
  const f=fixture({noAI:true,bootstrap:true,providerStatus:401});
  await assert.rejects(f.run,/OpenAI credential or model probe failed with HTTP 401/);
  assert.deepEqual(f.active,previous);
  assert.deepEqual(f.mutations,[]);
  assert.equal(f.files.size,0);
});
test('unexpected extra bindings prevent web upload and activation',async()=>{
  const f=fixture({noAI:true,bootstrap:true,unexpectedBinding:true});
  await assert.rejects(f.run,/Version bindings differ/);
  assert.deepEqual(f.active,previous);
  assert.deepEqual(f.mutations,['upload:'+backend]);
  assert.equal(f.files.size,0);
});
