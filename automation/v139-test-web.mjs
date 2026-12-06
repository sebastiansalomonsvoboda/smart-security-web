import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,randomBytes} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer}=process.env;
const worker='alpine-eye-security-v138-test';
const host='v138-test.alpine-eye.com';
const versionFormat=/^[0-9a-f-]{36}$/i;
const config='staging/wrangler.v139-travel-test.toml';
const expected="name = \"alpine-eye-security-v138-test\"\nmain = \"worker.mjs\"\ncompatibility_date = \"2026-12-01\"\nworkers_dev = false\npreview_urls = false\nkeep_vars = true\n\n[vars]\nALPINE_TRAVEL_TEST = \"true\"\nALPINE_ACCOUNT_REPORT_STORAGE = \"true\"\nV138_AI_ENABLED = \"true\"\nV138_OCCUPANCY_FEEDS_ENABLED = \"true\"\n\n[assets]\ndirectory = \".travel-test-assets\"\nbinding = \"ASSETS\"\nrun_worker_first = true\n\n[[services]]\nbinding = \"INTELLIGENCE\"\nservice = \"alpine-eye-intelligence-v138-test\"\n\n[[services]]\nbinding = \"LEGACY_AI\"\nservice = \"alpine-eye-legacy-beta-v135\"\n";
if(readFileSync(config,'utf8')!==expected) throw Error('Unexpected protected Travel Report configuration.');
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
  for(const path of ['/','/app','/sw.js','/travel-acceptance.html','/travel-acceptance.js','/app/report-storage',
    '/api/v135/entitlements','/api/v135/report','/api/v135/weather']){
    const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const target=response.headers.get('location');
    await response.body?.cancel();
    if(response.status<300||response.status>=400||!target||new URL(target).origin!==new URL(issuer).origin){
      throw Error('Unexpected anonymous test-host response for '+path);
    }
  }
}
async function runtime(requireCandidate=false){
  const {bindings}=await api('/settings');
  const ingress=await api('/subdomain');
  const checks={
    privateIngress:ingress?.enabled===false&&ingress?.previews_enabled===false,
    legacySecret:bindings?.some(b=>b.name==='LEGACY_AI_BETA_CODE'&&b.type==='secret_text')===true,
    legacyEnabled:bindings?.some(b=>b.name==='V138_AI_ENABLED'&&b.text==='true')===true,
    legacyBinding:bindings?.some(b=>b.name==='LEGACY_AI'&&b.service==='alpine-eye-legacy-beta-v135')===true,
    testBackend:bindings?.some(b=>b.name==='INTELLIGENCE'&&b.type==='service'&&b.service==='alpine-eye-intelligence-v138-test')===true
  };
  const storageBinding=bindings?.find(b=>b.name==='ALPINE_REPORT_STORAGE_KEYS');
  const storageReady=storageBinding?.type==='secret_text';
  checks.storageBindingType=storageBinding===undefined||storageReady;
  if(requireCandidate){
    checks.storageSecret=storageReady;
    for(const name of ['V138_OCCUPANCY_FEEDS_ENABLED','ALPINE_TRAVEL_TEST','ALPINE_ACCOUNT_REPORT_STORAGE']){
      checks[name]=bindings?.some(b=>b.name===name&&b.text==='true')===true;
    }
  }
  console.log('::notice title=Private test bindings::'+JSON.stringify({...checks,storageReady}));
  if(!Object.values(checks).every(Boolean)) throw Error('Required private test bindings failed validation.');
  return storageReady;
}
async function inventory(path) {
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
    headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(15000)
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data?.success) throw Error('Read-only Cloudflare inventory HTTP '+response.status);
  return data;
}

async function production() {
  const names=['alpine-eye-security-v135','alpine-eye-security-api-v135','alpine-eye-legacy-beta-v135'];
  return Promise.all(names.map(async name=>{
    const path='/workers/scripts/'+name;
    const [{result:{deployments}},{result:{bindings}}]=await Promise.all([
      inventory(path+'/deployments'),inventory(path+'/settings')
    ]);
    const versions=deployments?.[0]?.versions?.map(({version_id,percentage})=>({version_id,percentage}));
    if(!versions?.length||!versions.every(v=>versionFormat.test(v.version_id)&&Number.isFinite(v.percentage))){
      throw Error('Production deployment baseline could not be read.');
    }
    const services=bindings.filter(b=>b.type==='service').map(b=>[b.name,b.service]).sort();
    return {name,versions,services};
  }));
}

async function checkTestRoute() {
  const {result:domains,result_info:info}=await inventory('/workers/domains?per_page=100');
  if(!Array.isArray(domains)||info?.total_pages>1||domains.length>=100){
    throw Error('Worker domain inventory is incomplete.');
  }
  const routes=domains.filter(domain=>domain.service===worker||domain.hostname===host);
  if(routes.length!==1||routes[0].hostname!==host||routes[0].service!==worker){
    throw Error('The test host is not the exclusive custom domain of the test Worker.');
  }
}

async function checkDataIsolation() {
  const backend='/workers/scripts/alpine-eye-intelligence-v138-test/settings';
  const live='/workers/scripts/alpine-eye-security-api-v135/settings';
  const [{result:test},{result:production}]=await Promise.all([inventory(backend),inventory(live)]);
  const testDb=test.bindings.find(b=>b.type==='d1'&&b.name==='DB')?.id;
  const liveDbs=production.bindings.filter(b=>b.type==='d1').map(b=>b.id);
  const configured=(name,type)=>test.bindings.some(b=>b.name===name&&b.type===type);
  if(!versionFormat.test(testDb??'')||!liveDbs.length||liveDbs.some(id=>!versionFormat.test(id??'')||id===testDb)){
    throw Error('A separate test D1 database could not be verified.');
  }
  console.log('::notice title=Test provider configuration::'+JSON.stringify({
    ai:configured('OPENAI_API_KEY','secret_text')&&test.bindings.some(b=>b.name==='OPENAI_MODEL'),
    weather:configured('OPEN_METEO_API_KEY','secret_text')&&test.bindings.some(b=>b.name==='WEATHER_ENABLED'&&b.text==='true')
  }));
}

async function analytics() {
  try {
    const {result:sites,result_info:info}=await inventory('/rum/site_info/list?per_page=50');
    if(!Array.isArray(sites)||info?.total_pages>1||sites.length>=50||
       sites.some(site=>typeof site.host!=='string')) throw Error('Incomplete inventory');
    const domains=new Set([host,'security.alpine-eye.com','alpine-eye.com','*.alpine-eye.com']);
    const matches=sites.filter(site=>domains.has(site.host)||site.rules?.some(rule=>domains.has(rule.host)));
    console.log('::notice title=Web Analytics::'+matches.length+' potentially applicable site entries. Effective signed-in response still requires verification.');
  }catch(error){
    console.log('::warning title=Web Analytics::'+error.message);
  }
}

const liveBefore=await production();
console.log('::notice title=Production baseline::'+JSON.stringify(liveBefore));
await access();
const storageReady=await runtime();
await checkTestRoute();
await checkDataIsolation();
await analytics();
const previous=await active();
if((await api('/versions/'+previous))?.id!==previous) throw Error('Test rollback version unavailable.');
let deploymentAttempted=false;
try{
  deploymentAttempted=true;
  if(!storageReady&&!(await runtime())){
    const {privateKey}=generateKeyPairSync('rsa',{modulusLength:3072});
    const secret=JSON.stringify({accounts:randomBytes(32).toString('base64url'),archive:privateKey.export({format:'jwk'})});
    const {reportStorageMaterial}=await import(pathToFileURL(resolve('staging/report-storage.mjs')));
    await reportStorageMaterial(secret);
    execFileSync('npx',['--yes','wrangler@4.170.0','secret','put','ALPINE_REPORT_STORAGE_KEYS',
      '--config',config,'--name',worker],{input:secret,stdio:['pipe','inherit','inherit']});
    if(!(await runtime())) throw Error('The new test storage secret could not be confirmed.');
    console.log('::notice title=Test report storage::Created an independent encryption key on the test Worker.');
  }
  const beforeCodeDeploy=await active();
  execFileSync('npx',['--yes','wrangler@4.170.0','deploy','--config',config],{stdio:'inherit'});
  const deployed=await active();
  if(deployed===beforeCodeDeploy) throw Error('A new test version could not be confirmed.');
  await access();
  await runtime(true);
  await checkTestRoute();
  console.log('::notice title=V139 test Worker::Active '+deployed+'; rollback '+previous+'; nine anonymous paths protected. Signed-in checks remain open.');
}catch(error){
  if(deploymentAttempted&&await active()!==previous){
    await api('/deployments','POST',{strategy:'percentage',versions:[{version_id:previous,percentage:100}]});
    if(await active()!==previous) throw Error('Test Worker rollback was not confirmed.');
    await access();
  }
  throw error.code?Error('V139 test deploy failed.'):error;
} finally {
  if(JSON.stringify(await production())!==JSON.stringify(liveBefore)) throw Error('Production Worker baseline changed during the test operation.');
  console.log('::notice title=Production baseline::Worker versions, traffic and service bindings match the preflight.');
}
