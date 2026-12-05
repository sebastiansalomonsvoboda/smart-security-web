import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer}=process.env;
const worker='alpine-eye-security-v138-test';
const host='v138-test.alpine-eye.com';
const versionFormat=/^[0-9a-f-]{36}$/i;
const config='staging/wrangler.v139-test.toml';
const expected=[
  'name = "'+worker+'"','main = "worker.mjs"','compatibility_date = "2026-12-01"',
  'workers_dev = false','preview_urls = false','keep_vars = true','[vars]',
  'V138_AI_ENABLED = "true"','V138_OCCUPANCY_FEEDS_ENABLED = "true"',
  '[assets]','directory = ".domain-ai-assets"','binding = "ASSETS"','run_worker_first = true','[[services]]',
  'binding = "INTELLIGENCE"','service = "alpine-eye-intelligence-v138-test"',
  'binding = "LEGACY_AI"','service = "alpine-eye-legacy-beta-v135"'
];
const lines=readFileSync(config,'utf8').split('\n').map(x=>x.trim()).filter(Boolean);
if(lines.length!==expected.length+1||expected.some(line=>!lines.includes(line))) throw Error('Unexpected test deployment config.');
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')){
  throw Error('Protected credentials are incomplete.');
}
async function api(path,method='GET',body){
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/'+worker+path,{
    method,redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    ...(body?{body:JSON.stringify(body)}:{})
  });
  const output=await response.json().catch(()=>null);
  if(!response.ok||!output?.success) throw Error('Cloudflare test-worker request failed (HTTP '+response.status+').');
  return output.result;
}
async function active(){
  const current=(await api('/deployments')).deployments?.[0]?.versions;
  if(current?.length!==1||current[0].percentage!==100||!versionFormat.test(current[0].version_id)){
    throw Error('A single active test Worker version is required.');
  }
  return current[0].version_id;
}
async function access(){
  for(const path of ['/','/sw.js','/api/occupancy','/api/v135-beta/health','/api/v135/staging/health']){
    const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const target=response.headers.get('location');
    await response.body?.cancel();
    if(response.status<300||response.status>=400||!target||new URL(target).origin!==new URL(issuer).origin){
      throw Error('Unexpected anonymous test-host response for '+path);
    }
  }
}
async function runtime(requireTracker=false){
  const {bindings}=await api('/settings');
  const ingress=await api('/subdomain');
  if(ingress?.enabled!==false||ingress.previews_enabled!==false||
     !bindings?.some(b=>b.name==='LEGACY_AI_BETA_CODE'&&b.type==='secret_text')||
     !bindings.some(b=>b.name==='V138_AI_ENABLED'&&b.text==='true')||
     !bindings.some(b=>b.name==='LEGACY_AI'&&b.service==='alpine-eye-legacy-beta-v135')||
     !bindings.some(b=>b.name==='INTELLIGENCE'&&b.service==='alpine-eye-intelligence-v138-test')||
     (requireTracker&&!bindings.some(b=>b.name==='V138_OCCUPANCY_FEEDS_ENABLED'&&b.text==='true'))){
    throw Error('Existing private test bindings or flags could not be confirmed.');
  }
}
await access();
await runtime();
const previous=await active();
if((await api('/versions/'+previous))?.id!==previous) throw Error('Test rollback version unavailable.');
let deploymentAttempted=false;
try{
  deploymentAttempted=true;
  execFileSync('npx',['--yes','wrangler@4.170.0','deploy','--config',config],{stdio:'inherit'});
  const deployed=await active();
  if(deployed===previous) throw Error('A new test version could not be confirmed.');
  await access();
  await runtime(true);
  console.log('::notice title=V139 test Worker::Active '+deployed+'; rollback '+previous+'; five anonymous paths protected. Signed-in checks remain open.');
}catch(error){
  if(deploymentAttempted&&await active()!==previous){
    await api('/deployments','POST',{strategy:'percentage',versions:[{version_id:previous,percentage:100}]});
    if(await active()!==previous) throw Error('Test Worker rollback was not confirmed.');
    await access();
  }
  throw error.code?Error('V139 test deploy failed.'):error;
}
