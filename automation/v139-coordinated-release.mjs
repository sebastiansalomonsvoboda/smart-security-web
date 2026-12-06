import {execFileSync} from 'node:child_process';
import {writeFileSync,rmSync} from 'node:fs';
import {prepareHotfix} from './v139-live-hotfix.mjs';

const web='alpine-eye-security-v135';
const backend='alpine-eye-security-api-v135';
const host='security.alpine-eye.com';
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const baseline={
  [web]:'5f0bae9f-a38c-4b3e-b8b1-8da155a74423',
  [backend]:'faeaad70-ad4f-49d1-a80d-2bf8cbcdb679'
};
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer,
  ALPINE_EYE_OPENAI_API_KEY:bootstrapKey, ALPINE_EYE_OPENAI_MODEL:bootstrapModel,
  GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt,GITHUB_REF:ref}=process.env;
if(ref!=='refs/heads/v135-deployment-automation'||!/^\d+$/.test(run??'')||!/^\d+$/.test(attempt??'')||
   !/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')){
  throw Error('Protected release environment is incomplete.');
}
const script=name=>'/workers/scripts/'+name;
async function api(path,{method='GET',body,credential=token}={}){
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
    method,headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(15000),...(body&&{body:JSON.stringify(body)})
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||data?.success!==true) throw Error('Cloudflare API returned HTTP '+response.status+'.');
  return data.result;
}
async function active(name){
  const versions=(await api(script(name)+'/deployments')).deployments?.[0]?.versions;
  if(versions?.length!==1||versions[0].percentage!==100||!uuid.test(versions[0].version_id)){
    throw Error('Expected one active version for '+name+'.');
  }
  return versions[0].version_id;
}
async function version(name,id){
  const data=await api(script(name)+'/versions/'+id);
  if(data?.id!==id||!Array.isArray(data?.resources?.bindings))throw Error('Version identity or bindings unavailable for '+name+'.');
  return data;
}
async function privateIngress(name){
  const result=await api(script(name)+'/subdomain');
  if(result?.enabled!==false||result?.previews_enabled!==false) throw Error('Unexpected ingress on '+name+'.');
}
const assets=JSON.parse(execFileSync(process.execPath,['automation/v139-visitor-preflight.mjs','paths'],{cwd:'web',encoding:'utf8'}));
if(assets.length!==27)throw Error('Unexpected public exception inventory.');
const paths=[...new Set([...assets.map(x=>x.path_pattern),'/app','/app/report-storage','/app/live-feed-check',
  '/api/v135/entitlements','/api/v135/report','/api/v135/weather','/api/v135-beta/health',
  '/api/v135/assistant/health','/api/v135/assistant/ask',
  '/api/v139/places','/api/news-rss','/v135-stage/liveview/providers','/datenschutz','/admin'])];
async function accessChallenges(){
  await Promise.all(paths.map(async path=>{
    const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const location=response.headers.get('Location');
    await response.body?.cancel();
    if(response.status<300||response.status>=400||!location||new URL(location).origin!==new URL(issuer).origin){
      throw Error('Access challenge missing on '+path+'.');
    }
  }));
}
async function accessApplication(){
  const apps=await api('/access/apps?per_page=50');
  if(!Array.isArray(apps)||apps.length>=50)throw Error('Access application inventory incomplete.');
  const exact=apps.filter(app=>app.domain===host||app.destinations?.some(destination=>destination.uri===host));
  if(exact.length!==1||typeof exact[0].aud!=='string'||!exact[0].aud)throw Error('Expected one protected Access application.');
  return {audience:exact[0].aud,legacyName:/\bV135\b/i.test(exact[0].name??'')};
}
const bindingsOf=data=>data.resources.bindings;
function assertBindings(previous,candidate,worker,additions=[]){
  const sorted=bindings=>bindings.filter(binding=>binding.type!=='assets')
    .map(binding=>[binding.name,binding.type,binding.text??null,binding.id??null,binding.service??null,
      binding.environment??null,binding.namespace_id??null,binding.simple??null])
    .sort((a,b)=>a[0].localeCompare(b[0]));
  if(JSON.stringify(sorted([...bindingsOf(previous),...additions]))!==JSON.stringify(sorted(bindingsOf(candidate)))){
    throw Error('Version bindings differ from the reviewed baseline for '+worker+'.');
  }
}
function backendConfig(previous,audience){
  const bindings=bindingsOf(previous);
  const runtime=previous.resources.script_runtime;
  const flags=runtime?.compatibility_flags;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(runtime?.compatibility_date??'')||!Array.isArray(flags)||
     !flags.some(flag=>flag==='nodejs_compat')||flags.some(flag=>!/^[a-z0-9_]+$/.test(flag))){
    throw Error('Existing backend runtime settings could not be confirmed.');
  }
  const one=(name,type)=>bindings.filter(binding=>binding.name===name&&binding.type===type).length===1;
  const variable=name=>bindings.find(binding=>binding.type==='plain_text'&&binding.name===name)?.text;
  const database=bindings.filter(binding=>binding.type==='d1');
  console.log('::notice title=Production AI configuration::'+JSON.stringify({
    aiSecret:one('OPENAI_API_KEY','secret_text'),model:!!variable('OPENAI_MODEL'),
    accessConfigured:variable('ACCESS_ISSUER')?.replace(/\/$/,'')===issuer.replace(/\/$/,'')&&variable('ACCESS_AUDIENCE')===audience
  }));
  const hasKey=one('OPENAI_API_KEY','secret_text');
  const hasModel=typeof variable('OPENAI_MODEL')==='string'&&!!variable('OPENAI_MODEL').trim();
  if(bindings.filter(binding=>binding.name==='OPENAI_API_KEY').length!==Number(hasKey)||
     bindings.filter(binding=>binding.name==='OPENAI_MODEL').length!==Number(hasModel)){
    throw Error('An existing OpenAI binding has the wrong type or value. No replacement attempted.');
  }
  const model=hasModel?variable('OPENAI_MODEL'):bootstrapModel||'gpt-5-mini';
  const additions=[];
  if(!hasKey){
    if(!bootstrapKey||!/^sk-[A-Za-z0-9_-]+$/.test(bootstrapKey)){
      throw Error('Add the approved OpenAI key as ALPINE_EYE_OPENAI_API_KEY in the alpine-eye-protected GitHub environment. No upload started.');
    }
    additions.push({name:'OPENAI_API_KEY',type:'secret_text'});
  }
  if(!hasModel){
    if(!/^[a-z0-9][a-z0-9._-]{0,79}$/.test(model))throw Error('Invalid approved OpenAI model name. No upload started.');
    additions.push({name:'OPENAI_MODEL',type:'plain_text',text:model});
  }
  if(hasKey&&!hasModel){
    console.log('::notice title=AI verification scope::The existing Cloudflare secret is retained. Provider verification requires an authenticated application request.');
  }
  if(database.length!==1||database[0].name!=='DB'||!uuid.test(database[0].id??'')||
     bindings.some(binding=>!['plain_text','secret_text','d1'].includes(binding.type))||
     variable('ACCESS_ISSUER')?.replace(/\/$/,'')!==issuer.replace(/\/$/,'')||variable('ACCESS_AUDIENCE')!==audience||
     variable('V135_STAGING')!=='true'||variable('ALPINE_PHASE3_PROVIDER_PROBE')==='true'){
    throw Error('Existing LIVE AI, Access or backend bindings could not be confirmed. No credential or entitlement changes attempted.');
  }
  const vars=[...bindings,...additions].filter(binding=>binding.type==='plain_text');
  if(vars.some(binding=>!/^[A-Z][A-Z0-9_]*$/.test(binding.name)||typeof binding.text!=='string'||/[\x00-\x1F]/.test(binding.text))){
    throw Error('Unexpected backend variable schema.');
  }
  const config=[
    'name = "'+backend+'"','main = "worker.mjs"','compatibility_date = '+JSON.stringify(runtime.compatibility_date),
    'compatibility_flags = '+JSON.stringify(flags),'workers_dev = false','preview_urls = false','keep_vars = true',
    '[vars]',...vars.map(binding=>binding.name+' = '+JSON.stringify(binding.text)),
    '[[d1_databases]]','binding = "DB"','database_id = "'+database[0].id+'"'
  ].join('\n')+'\n';
  return {config,additions,model,key:hasKey?null:bootstrapKey};
}
async function verifyProvider(key,model){
  const response=await fetch('https://api.openai.com/v1/responses',{
    method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(30000),body:JSON.stringify({
      model,input:'Reply with exactly OK.',max_output_tokens:128,reasoning:{effort:'low'},store:false
    })
  });
  if(!response.ok)throw Error('OpenAI credential or model probe failed with HTTP '+response.status+'. No upload started.');
  const result=await response.json().catch(()=>null);
  if(result?.status!=='completed'||!Array.isArray(result.output)||!result.output.some(item=>
    item.type==='message'&&item.content?.some(part=>part.type==='output_text'&&/^OK[.!]?$/i.test(part.text?.trim()??'')))){
    throw Error('OpenAI did not complete the synthetic response check. No upload started.');
  }
  console.log('::notice title=OpenAI preflight passed::The protected credential and selected model generated the synthetic response.');
}
function webBindings(bindings){
  const records=bindings.filter(record=>record.name==='INTELLIGENCE');
  if(records.length!==1||records[0].type!=='service'||records[0].service!==backend||
     bindings.filter(item=>item.name==='ALPINE_REPORT_STORAGE_KEYS'&&item.type==='secret_text').length!==1||
     bindings.filter(item=>item.name==='ALPINE_ACCOUNT_REPORT_STORAGE'&&item.text==='true').length!==1||
     bindings.some(item=>item.name==='LEGACY_AI'||item.name==='LEGACY_AI_BETA_CODE'||
       ['V138_AI_ENABLED','ALPINE_PRIVACY_PUBLIC'].includes(item.name)&&item.text!=='false')){
    throw Error('Unexpected Web release bindings.');
  }
}
function upload(cwd,config,label,secretsFile){
  const tag='alpine-v139-paired-'+label+'-'+run+'-'+attempt;
  let output;
  try{
    const {ALPINE_EYE_OPENAI_API_KEY:unused,...uploadEnv}=process.env;
    output=execFileSync('npx',['--yes','wrangler@4.170.0','versions','upload','--tag',tag,'--config',config,
      ...(secretsFile?['--secrets-file',secretsFile]:[])],
      {cwd,encoding:'utf8',stdio:['ignore','pipe','ignore'],env:{...uploadEnv,NO_COLOR:'1',WRANGLER_SEND_METRICS:'false'}});
  }catch{throw Error('Worker upload failed for '+label+'.');}
  const id=output.match(/^Worker Version ID: ([a-f0-9-]{36})\s*$/im)?.[1];
  if(!uuid.test(id??''))throw Error('Upload did not return a version ID for '+label+'.');
  return {id,tag};
}
async function verifyUpload(name,previous,{id,tag},additions=[]){
  const data=await version(name,id);
  if((data.annotations?.['workers/tag']??data.metadata?.annotations?.['workers/tag'])!==tag||id===baseline[name]){
    throw Error('Uploaded tag or identity mismatch for '+name+'.');
  }
  assertBindings(previous,data,name,additions);
  const runtime=value=>[value.resources.script_runtime?.compatibility_date,
    [...(value.resources.script_runtime?.compatibility_flags??[])].sort()];
  if(JSON.stringify(runtime(previous))!==JSON.stringify(runtime(data)))throw Error('Worker runtime changed for '+name+'.');
  if(name===web)webBindings(bindingsOf(data));
}
async function activate(name,id){
  await api(script(name)+'/deployments',{method:'POST',body:{strategy:'percentage',versions:[{version_id:id,percentage:100}]}});
  if(await active(name)!==id)throw Error('Traffic switch was not confirmed for '+name+'.');
}
async function confirmBaseline(){
  await Promise.all([web,backend].map(async name=>{
    if(await active(name)!==baseline[name])throw Error('Production baseline changed for '+name+'.');
    await privateIngress(name);
  }));
}
async function checkAnalytics(){
  try{
    const result=await api('/rum/site_info/list?per_page=50');
    if(!Array.isArray(result)||result.length>=50) throw Error('Analytics inventory incomplete.');
    const domains=new Set([host,'alpine-eye.com','*.alpine-eye.com']);
    const count=result.filter(site=>domains.has(site.host)||site.rules?.some(rule=>domains.has(rule.host))).length;
    console.log('::notice title=Web Analytics inventory::Matching entries '+count+'. Browser verification is still required.');
  }catch (error){
    console.log('::warning title=Web Analytics unverified::'+(/HTTP 403/.test(error.message)?
      'HTTP 403 on analytics inventory. Verify the effective dashboard rule with the existing owner account.':
      'Analytics inventory could not be confirmed.'));
  }
}

await confirmBaseline();
console.log('::notice title=Production traffic confirmed::Web '+baseline[web]+' and backend '+baseline[backend]+' each at 100%.');
const [previousWeb,previousBackend,access]=await Promise.all([version(web,baseline[web]),version(backend,baseline[backend]),accessApplication()]);
webBindings(bindingsOf(previousWeb));
const {config,additions,model,key}=backendConfig(previousBackend,access.audience);
console.log('::notice title=Access login branding::'+(access.legacyName?'The existing Access application name contains V135.':'The existing Access application name has no V135 label.'));
await accessChallenges();
if(key)await verifyProvider(key,model);
let confirmPremium=async()=>{};
if(process.env.V139_LIVE_HOTFIX==='true'){
  console.log('::notice title=LIVE weather configuration::'+JSON.stringify({enabled:bindingsOf(previousBackend).some(binding=>binding.name==='WEATHER_ENABLED'&&binding.text==='true'),
    providerKey:bindingsOf(previousBackend).some(binding=>binding.name==='OPEN_METEO_API_KEY'&&binding.type==='secret_text')}));
  if(additions.length)throw Error('The new LIVE baseline must already contain the approved OpenAI configuration.');
  const {assistantProvider,reportProvider}=await import('../backend/v135/worker.mjs');
  const {buildPayload:previousPayload}=await import('../backend/worker.mjs');
  confirmPremium=await prepareHotfix({account,token,d1Token:process.env.V139_D1_TOKEN,
    email:process.env.ACCESS_EMAIL,key:bootstrapKey,model,audience:access.audience,
    database:bindingsOf(previousBackend).find(binding=>binding.name==='DB'&&binding.type==='d1')?.id,
    api,assistantProvider,reportProvider,previousPayload});
}
const originalSchedules=await api(script(backend)+'/schedules');
const generated='backend/v135/wrangler.paired-release.generated.toml';
const secretFile='wrangler.paired-release.generated.secrets.json';
const candidates={};
let wroteSecret=false;
try{
  writeFileSync(generated,config,{flag:'wx',mode:0o600});
  if(key){
    writeFileSync('backend/v135/'+secretFile,JSON.stringify({OPENAI_API_KEY:key}),{flag:'wx',mode:0o600});
    wroteSecret=true;
  }
  candidates[backend]=upload('backend/v135','wrangler.paired-release.generated.toml','backend',wroteSecret?secretFile:null);
  await verifyUpload(backend,previousBackend,candidates[backend],additions);
  candidates[web]=upload('web','staging/wrangler.v139-visitor.toml','web');
  await verifyUpload(web,previousWeb,candidates[web]);
  await confirmBaseline();
  await accessChallenges();
  await activate(backend,candidates[backend].id);
  await accessChallenges();
  await activate(web,candidates[web].id);
  await Promise.all([privateIngress(web),privateIngress(backend),accessChallenges()]);
  if(JSON.stringify(await accessApplication())!==JSON.stringify(access)||
     JSON.stringify(await api(script(backend)+'/schedules'))!==JSON.stringify(originalSchedules)||
     await active(web)!==candidates[web].id||await active(backend)!==candidates[backend].id){
    throw Error('Post-activation baseline checks failed.');
  }
  await confirmPremium();
} catch(error){
  const rollbackErrors=[];
  for(const name of [web,backend]){
    if(!candidates[name])continue;
    try{
      const current=await active(name);
      if(current===candidates[name].id) await activate(name,baseline[name]);
      else if(current!==baseline[name]) throw Error('Concurrent activation.');
    } catch { rollbackErrors.push(name); }
  }
  await confirmBaseline();
  await accessChallenges();
  if(rollbackErrors.length)throw Error('Rollback could not be confirmed for '+rollbackErrors.join(', ')+'.');
  console.log('::notice title=Rollback confirmed::Both baseline versions serve traffic behind Access.');
  throw error;
} finally {
  if(wroteSecret)rmSync('backend/v135/'+secretFile,{force:true});
  rmSync(generated,{force:true});
}
for(const name of [backend,web]) console.log('::notice title=Protected Worker active::'+name+' '+candidates[name].id+' at 100%; rollback '+baseline[name]+'.');
console.log('::notice title=Access verified::'+paths.length+' anonymous paths challenged. Signed-in acceptance is still required.');
await checkAnalytics();
