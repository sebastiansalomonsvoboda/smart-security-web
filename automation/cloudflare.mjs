import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {randomBytes} from 'node:crypto';

class PreflightError extends Error {}

function apiStage(path) {
  const endpoint=path.split('?')[0];
  if (endpoint==='/zones') return 'zone lookup';
  if (endpoint.endsWith('/dns_records')) return 'DNS inventory';
  if (endpoint.endsWith('/d1/database')) return 'D1 inventory';
  if (endpoint.endsWith('/query')) return 'D1 read-only schema query';
  if (endpoint.endsWith('/workers/domains')) return 'Worker domain routing';
  if (endpoint.endsWith('/access/organizations')) return 'Access organization';
  if (endpoint.endsWith('/policies')) return 'Access policies';
  if (endpoint.endsWith('/access/apps')) return 'Access applications';
  return 'Worker deployment';
}

async function main() {
  const mode=process.argv[2];
  const test=mode==='v138-test'||mode==='v138-test-check';
  const app=JSON.parse(readFileSync(new URL('./alpine-eye.json',import.meta.url)));
  if(test) Object.assign(app,{
    hostname:'v138-test.alpine-eye.com',worker:'alpine-eye-security-v138-test',
    backend:'alpine-eye-intelligence-v138-test',database:'alpine-eye-v138-test'
  });
  const account=process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token=process.env.CLOUDFLARE_API_TOKEN?.trim();
  const d1Token=test?process.env.V138_D1_TOKEN?.trim():token;
  const issuer=process.env.ACCESS_ISSUER?.trim().replace(/\/$/,'');
  const email=process.env.ACCESS_EMAIL?.trim();
  if (!/^[a-f0-9]{32}$/i.test(account ?? '')) throw new PreflightError('CLOUDFLARE_ACCOUNT_ID missing or invalid.');
  if (!token) throw new PreflightError('CLOUDFLARE_API_TOKEN missing.');
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer ?? '')) throw new PreflightError('ACCESS_ISSUER missing or invalid.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? '')) throw new PreflightError('ACCESS_EMAIL missing or invalid.');
  const accountPath='/accounts/'+account;
  const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  async function api(path,method='GET',body) {
    const stage=apiStage(path);
    const credential=path.startsWith(accountPath+'/d1/')?d1Token:token;
    if(!credential) throw new PreflightError('V138 D1 token missing. Set ALPINE_EYE_V138_D1_TOKEN in the protected environment.');
    let response;
    try {
      response=await fetch('https://api.cloudflare.com/client/v4'+path,{
        method,redirect:'error',signal:AbortSignal.timeout(30000),
        headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},
        ...(body===undefined?{}:{body:JSON.stringify(body)})
      });
    } catch { throw new PreflightError(stage+' could not reach the Cloudflare API.'); }
    const data=await response.json().catch(()=>null);
    if (!response.ok || !data?.success) {
      const codes=Array.isArray(data?.errors) ? data.errors.map(error=>error?.code)
        .filter(code=>Number.isSafeInteger(code) && code>0 && code<10000000).slice(0,4) : [];
      throw new PreflightError(stage+' failed (HTTP '+response.status+(codes.length?', codes '+codes.join(', '):'')+').');
    }
    return data;
  }
  async function list(path) {
    const all=[];
    for(let page=1;page<=50;page++){
      const answer=await api(path+(path.includes('?')?'&':'?')+'page='+page+'&per_page=50');
      if(!Array.isArray(answer.result)) throw new PreflightError('Unexpected Cloudflare API list.');
      all.push(...answer.result);
      if(answer.result_info?.total_pages ? page>=answer.result_info.total_pages : answer.result.length<50) return all;
    }
    throw new PreflightError('Cloudflare inventory exceeds the preflight limit.');
  }
  function only(rows,description) {
    if(rows.length!==1) throw new PreflightError('Expected exactly one '+description+'.');
    return rows[0];
  }
  function wrangler(args,cwd,input,credential=token) {
    execFileSync('npx',['--yes','wrangler@4.170.0',...args],{cwd,input,env:{...process.env,CLOUDFLARE_API_TOKEN:credential},stdio:[input===undefined?'inherit':'pipe','inherit','inherit']});
  }
  const access=accountPath+'/access/apps';
  const ai='alpine-eye-legacy-beta-v135';
  const aiPath=accountPath+'/workers/scripts/'+ai;
  const probes=[
    ()=>list('/zones?name='+app.zone+'&status=active'),
    ()=>list(accountPath+'/d1/database?name='+app.database),
    ()=>list(accountPath+'/workers/domains'),
    ()=>api(accountPath+'/access/organizations'),
    ()=>list(access),
    async ()=>{
      try{
        const response=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:AbortSignal.timeout(10000)});
        if(response.ok&&(await response.json()).keys?.some(key=>key.kty==='RSA'&&
          typeof key.kid==='string'&&typeof key.n==='string'&&typeof key.e==='string')) return;
      } catch {}
      throw new PreflightError('Cloudflare Access signing keys unavailable.');
    },
    async ()=>{
      if(!test) return;
      const results=await Promise.allSettled([api(aiPath+'/settings'),api(aiPath+'/subdomain')]);
      const failed=results.filter(result=>result.status==='rejected');
      if(failed.length) throw new PreflightError('Private AI inspection failed: '+failed.map(result=>result.reason.message).join(' | '));
      return results.map(result=>result.value.result);
    }
  ];
  const results=await Promise.allSettled(probes.map(probe=>probe()));
  const errors=results.filter(result=>result.status==='rejected');
  if(errors.length) throw new PreflightError(errors.map(result=>result.reason instanceof PreflightError?
    result.reason.message:'Unexpected Cloudflare read preflight response.').join(' | '));
  const [zones,databases,domains,organization,apps,,aiMetadata]=results.map(result=>result.value);
  const zone=only(zones.filter(z=>z.name===app.zone && z.account?.id===account),'active zone in the selected account');
  let db=databases.length===0 && test ? null :
    only(databases.filter(row=>row.name===app.database && uuid.test(row.uuid)),'dedicated database');
  // D1's query endpoint uses POST even for a read-only SQL statement.
  async function verifySchema(){
    const schema=await api(accountPath+'/d1/database/'+db.uuid+'/query','POST',{
      sql:"SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('entitlements','usage','global_usage','report_cache','targets','events','subscriptions','email_settings','deliveries','monitor_status','report_jobs')"
    });
    if(schema.result?.[0]?.success!==true || schema.result[0].results?.[0]?.n!==11){
      throw new PreflightError('The selected database does not have the required V135 schema.');
    }
  }
  if(!test) await verifySchema();
  const records=await list('/zones/'+zone.id+'/dns_records?name='+app.hostname);
  const routes=domains.filter(row=>row.hostname===app.hostname);
  if(routes.length>1 || routes.some(row=>row.service!==app.worker || row.zone_id!==zone.id)) throw new PreflightError('Target hostname already has another owner.');
  if(!routes.length && records.some(row=>row.name===app.hostname)) throw new PreflightError('Existing DNS record requires manual review.');
  const team=organization.result?.auth_domain;
  if(typeof team!=='string' || new URL(team.includes('://')?team:'https://'+team).origin!==issuer) throw new PreflightError('Access issuer does not match the selected account.');
  const usesHost=row=>[row.domain,...(row.destinations??[]).map(d=>d.uri),...(row.self_hosted_domains??[])].some(
    value=>typeof value==='string' && (value===app.hostname || value.startsWith(app.hostname+'/')));
  const matching=apps.filter(usesHost);
  async function verifyPolicy(application) {
    if (!uuid.test(application.id) || !/^[a-f0-9]{64}$/i.test(application.aud ?? '') ||
        application.type!=='self_hosted' || application.domain!==app.hostname) throw new PreflightError('Unexpected Access application.');
    const policies=await list(access+'/'+application.id+'/policies');
    const policy=only(policies,'Access policy for the app');
    if (policy.decision!=='allow' || policy.include?.length!==1 ||
        policy.include[0]?.email?.email!==email || policy.exclude?.length || policy.require?.length) {
      throw new PreflightError('Access policy differs from the approved email-only policy.');
    }
  }
  async function verifyIngress() {
    for(const path of ['/','/sw.js','/v135.webmanifest','/api/v135/staging/health','/v135-stage/liveview/providers','/api/v135-beta/health']){
      const response=await fetch('https://'+app.hostname+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      const location=response.headers.get('location');
      const authorizedRedirect=location && new URL(location,'https://'+app.hostname).origin===issuer;
      if (response.status>=300 && response.status<400 && authorizedRedirect) continue;
      throw new PreflightError('Expected Cloudflare Access login for '+path+' (HTTP '+response.status+').');
    }
  }
  if(test){
    const [settings,ingress]=aiMetadata;
    if(ingress.enabled!==false||ingress.previews_enabled!==false||
       domains.some(row=>row.service===ai)||
       !settings.bindings?.some(row=>row.name==='OPENAI_API_KEY'&&row.type==='secret_text')){
      throw new PreflightError('The private AI worker or its runtime secret could not be verified.');
    }
  }
  if(mode==='check'||mode==='v138-test-check'){
    if(matching.length) await verifyPolicy(only(matching,'exact hostname Access application'));
    if(routes.length){if(!matching.length) throw new PreflightError('Existing domain has no exact Access application.');await verifyIngress();}
    console.log('Scoped Cloudflare preflight passed.');
  } else if(mode==='rollback'){
    if(!routes.length) throw new PreflightError('Rollback requires the existing protected domain.');
    await verifyPolicy(only(matching,'exact hostname Access application'));
    for(const [worker,version] of [[app.backend,process.env.BACKEND_VERSION],[app.worker,process.env.WEB_VERSION]]){
      if(!uuid.test(version??'')) throw new PreflightError('Both recorded version IDs are required.');
      await api(accountPath+'/workers/scripts/'+worker+'/versions/'+version);
    }
    for(const [worker,version] of [[app.backend,process.env.BACKEND_VERSION],[app.worker,process.env.WEB_VERSION]]){
      await api(accountPath+'/workers/scripts/'+worker+'/deployments','POST',{strategy:'percentage',versions:[{version_id:version,percentage:100}]});
    }
    await verifyIngress();
    console.log('Dedicated workers rolled back and Access verified.');
  } else if(mode==='deploy'||test){
    const credential=test?randomBytes(32).toString('hex'):undefined;
    if(routes.length){if(!matching.length) throw new PreflightError('Existing domain has no exact Access application.');await verifyIngress();}
    if(matching.length) await verifyPolicy(only(matching,'exact hostname Access application'));
    if(test && !db){
      db=(await api(accountPath+'/d1/database','POST',{name:app.database})).result;
      if(db?.name!==app.database||!uuid.test(db.uuid)) throw new PreflightError('Unexpected V138 test database.');
    }
    const backend=resolve('backend/v135');
    const backendConfig=readFileSync(resolve(backend,'wrangler.toml'),'utf8')
      .replace(/^name = "smart-security-intelligence-staging"$/m,'name = '+JSON.stringify(app.backend))
      .replace(/\n\[triggers\][\s\S]*$/,'')
      .replace(/^keep_vars = true$/m,'keep_vars = false');
    if(!backendConfig.includes('name = '+JSON.stringify(app.backend))) throw new PreflightError('Backend template changed.');
    const d1Binding='\n\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = '+JSON.stringify(app.database)+'\ndatabase_id = '+JSON.stringify(db.uuid)+'\n';
    if(test){
      writeFileSync(resolve(backend,'wrangler.v138-db.generated.toml'),backendConfig+d1Binding);
      wrangler(['d1','migrations','apply',app.database,'--remote','--config','wrangler.v138-db.generated.toml'],backend,undefined,d1Token);
      await verifySchema();
    }
    const application=matching.length ? only(matching,'exact hostname Access application') :
      (await api(access,'POST',{name:test?'ALPINE EYE V138 protected test':'ALPINE EYE Security V135',type:'self_hosted',domain:app.hostname,
        app_launcher_visible:false,session_duration:'24h',policies:[{name:'ALPINE EYE authorized tester',decision:'allow',include:[{email:{email}}]}]})).result;
    await verifyPolicy(application);
    writeFileSync(resolve(backend,'wrangler.domain.toml'),backendConfig+
      '\nACCESS_ISSUER = '+JSON.stringify(issuer)+'\nACCESS_AUDIENCE = '+JSON.stringify(application.aud)+
      d1Binding);
    const webConfig=readFileSync(test?'staging/wrangler.v138-test.toml':'staging/wrangler.security.toml','utf8')
      .replace(/^V138_AI_ENABLED = "false"$/m,'V138_AI_ENABLED = "true"')
      .replace(
      /^service = "smart-security-intelligence-staging"$/m,'service = '+JSON.stringify(app.backend));
    if(!webConfig.includes('service = '+JSON.stringify(app.backend))) throw new PreflightError('Web template changed.');
    writeFileSync('staging/wrangler.domain.generated.toml',webConfig);
    wrangler(['deploy','--config','wrangler.domain.toml'],backend);
    wrangler(['deploy','--config','staging/wrangler.domain.generated.toml'],process.cwd());
    if(test){
      const template=readFileSync('backend/wrangler.security-beta.toml','utf8')
        .replace(/^MODE = "closed"$/m,'MODE = "beta"\nOPENAI_MODEL = "gpt-5-mini"')
        .replace(/^GLOBAL_DAY = "100"$/m,'GLOBAL_DAY = "10"')
        .replace(/^GLOBAL_MONTH = "1000"$/m,'GLOBAL_MONTH = "30"');
      if(!template.includes('name = '+JSON.stringify(ai))||!template.includes('MODE = "beta"')){
        throw new PreflightError('Private AI template changed.');
      }
      writeFileSync('backend/wrangler.v138.generated.toml',template);
      wrangler(['secret','bulk','--config','staging/wrangler.domain.generated.toml'],process.cwd(),
        JSON.stringify({LEGACY_AI_BETA_CODE:credential}));
      wrangler(['secret','bulk','--config','wrangler.v138.generated.toml'],resolve('backend'),
        JSON.stringify({BETA_CODE:credential,QUOTA_SALT:randomBytes(32).toString('hex')}));
      wrangler(['deploy','--config','wrangler.v138.generated.toml'],resolve('backend'));
    }
    if(!routes.length) await api(accountPath+'/workers/domains','PUT',{hostname:app.hostname,service:app.worker,zone_id:zone.id,environment:'production'});
    for(let attempt=1;;attempt++){
      try{await verifyIngress();break;}catch(error){if(attempt===10)throw error;await new Promise(done=>setTimeout(done,15000));}
    }
    console.log(test?'V138 test host is protected. Signed-in real AI test remains required.':'Protected custom domain verified. Signed-in device acceptance remains required.');
  } else throw new PreflightError('Unknown operation.');
}

main().catch(error=>{
  const message=error instanceof PreflightError ? error.message : 'Unexpected failure during the protected Cloudflare operation.';
  console.error('::error title=ALPINE EYE Cloudflare::'+message);
  process.exitCode=1;
});
