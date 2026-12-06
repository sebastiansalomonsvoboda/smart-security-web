import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareHotfix} from './v139-live-hotfix.mjs';

const identity='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const app='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const database='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const email='owner@example.test';
function fixture({allow=true,provider='generated',tier}={}){
  const writes=[],probes=[];
  const api=async(path,options)=>{
    if(path==='/access/apps?per_page=50')return [{id:app,domain:'security.alpine-eye.com',aud:'fixture-audience'}];
    if(path.includes('/policies'))return allow?[{decision:'allow',include:[{email:{email}}]}]:[];
    if(path.startsWith('/access/users?'))return [{id:identity,email}];
    if(path==='/d1/database/'+database)return {uuid:database,name:'production-fixture'};
    assert.equal(path,'/d1/database/'+database+'/query');
    assert.equal(options.credential,'d1-fixture');
    assert.deepEqual(options.body.params,[identity]);
    if(options.body.sql.startsWith('INSERT'))writes.push(options.body.params);
    return [{success:true,results:options.body.sql.startsWith('INSERT')?[{tier:'premium'}]:tier?[{tier}]:[]}];
  };
  const start=()=>prepareHotfix({account:'account',token:'token',d1Token:'d1-fixture',email,key:'fictional-key',model:'gpt-5-mini',
    audience:'fixture-audience',database,api,previousPayload:()=>({instructions:'fixture'}),
    assistantProvider:async(body)=>{probes.push(body.mode);return {status:provider,live:true};},
    reportProvider:async(body,profile)=>{probes.push(body.city);assert.ok(profile);return {status:provider};},
    fetcher:async(url)=>new Response(JSON.stringify({status:'completed'}),{status:url.startsWith('https://api.openai.com')?200:403})});
  return {start,writes,probes};
}
test('only the designated Access identity is granted after the protected preparation',async()=>{
  const f=fixture();
  const apply=await f.start();
  assert.deepEqual(f.writes,[]);
  assert.deepEqual(f.probes,['safety','safety','briefing','Paris','Winterthur','Faro','Lusaka']);
  await apply();
  assert.deepEqual(f.writes,[[identity]]);
});
test('an existing PREMIUM entitlement is not rewritten',async()=>{
  const f=fixture({tier:'premium'});
  await (await f.start())();
  assert.deepEqual(f.writes,[]);
});
test('an unlisted Access identity or provider failure stops without any entitlement change',async()=>{
  for(const options of [{allow:false},{provider:'http_429'}]){
    const f=fixture(options);
    await assert.rejects(f.start());
    assert.deepEqual(f.writes,[]);
  }
});
