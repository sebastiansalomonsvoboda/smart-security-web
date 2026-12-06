import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer,V138_D1_TOKEN:d1Token}=process.env;
const test='alpine-eye-intelligence-v138-test';
const live='alpine-eye-security-api-v135';
const web='alpine-eye-security-v138-test';
const host='v138-test.alpine-eye.com';
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!d1Token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')){
  throw Error('Protected configuration is incomplete.');
}
async function api(path,body,{method=body?'POST':'GET',credential=token}={}){
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
    method,redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},
    ...(body&&{body:JSON.stringify(body)})
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||data?.success!==true) throw Error('Cloudflare deployment API HTTP '+response.status);
  return data.result;
}
const workerPath=name=>'/workers/scripts/'+name;
const bindings=async name=>(await api(workerPath(name)+'/settings')).bindings;
async function active(name){
  const current=(await api(workerPath(name)+'/deployments')).deployments?.[0]?.versions;
  if(current?.length!==1||current[0].percentage!==100||!uuid.test(current[0].version_id)){
    throw Error('Expected one active Worker version.');
  }
  return current[0].version_id;
}
async function production(){
  return Promise.all(['alpine-eye-security-v135',live,'alpine-eye-legacy-beta-v135'].map(active));
}
async function protectedAccess(){
  for(const path of ['/app','/api/v135/report','/travel-acceptance.html']){
    const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const target=response.headers.get('location');
    await response.body?.cancel();
    if(response.status<300||response.status>=400||!target||new URL(target).origin!==new URL(issuer).origin){
      throw Error('Test Access check failed for '+path);
    }
  }
}
async function backendSettings(){
  const [current,ingress,front]=await Promise.all([
    bindings(test),api(workerPath(test)+'/subdomain'),bindings(web)
  ]);
  if(ingress.enabled!==false||ingress.previews_enabled!==false||
     !front.some(b=>b.name==='INTELLIGENCE'&&b.type==='service'&&b.service===test)){
    throw Error('Test backend isolation could not be confirmed.');
  }
  if(!current.some(b=>b.name==='V135_STAGING'&&b.text==='true')||
     !current.some(b=>b.name==='OPENAI_API_KEY'&&b.type==='secret_text')||
     !current.some(b=>b.name==='OPENAI_MODEL')||
     !current.some(b=>b.name==='ACCESS_ISSUER'&&b.text?.replace(/\/$/,'')===issuer.replace(/\/$/,''))||
     !current.some(b=>b.name==='ACCESS_AUDIENCE'&&typeof b.text==='string'&&b.text.length>0)||
     current.some(b=>!['d1','plain_text','secret_text'].includes(b.type))||
     current.filter(b=>b.type==='d1').length!==1){
    throw Error('Test backend bindings could not be safely preserved.');
  }
  return current;
}

const baseline=await production();
await protectedAccess();
const current=await backendSettings();
const db=current.find(b=>b.type==='d1'&&b.name==='DB')?.id;
const liveDbs=(await bindings(live)).filter(b=>b.type==='d1').map(b=>b.id);
if(!uuid.test(db??'')||!liveDbs.length||liveDbs.some(id=>!uuid.test(id??'')||id===db)){
  throw Error('Separate test D1 could not be confirmed.');
}
const schedules=workerPath(test)+'/schedules';
const originalSchedules=(await api(schedules)).schedules;
if(!Array.isArray(originalSchedules)||originalSchedules.length!==0) throw Error('Expected no existing test backend schedules.');
const {name:databaseName,uuid:databaseId}=await api('/d1/database/'+db,undefined,{credential:d1Token});
if(databaseName!=='alpine-eye-v138-test'||databaseId!==db) throw Error('Unexpected test database.');
const previous=await active(test);
if((await api(workerPath(test)+'/versions/'+previous)).id!==previous) throw Error('Test rollback unavailable.');
const directory='backend/v135';
const config='wrangler.phase3-test.generated.toml';
writeFileSync(directory+'/'+config,`name = "${test}"
main = "worker.mjs"
compatibility_date = "2026-12-01"
compatibility_flags = ["nodejs_compat"]
workers_dev = false
preview_urls = false
keep_vars = true

[vars]
V135_STAGING = "true"
ALPINE_PHASE3_PROVIDER_PROBE = "true"

[[d1_databases]]
binding = "DB"
database_name = "alpine-eye-v138-test"
database_id = "${db}"
`);
const wrangler=(...args)=>execFileSync('npx',['--yes','wrangler@4.170.0','deploy','--config',config,...args],
  {cwd:directory,stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
wrangler('--dry-run');
try{
  wrangler();
  const deployed=await active(test);
  if(deployed===previous) throw Error('New backend version was not confirmed.');
  const updated=await backendSettings();
  if(updated.find(b=>b.type==='d1'&&b.name==='DB')?.id!==db||
     current.some(before=>!updated.some(after=>after.name===before.name&&after.type===before.type&&
       (before.type!=='plain_text'||after.text===before.text)))){
    throw Error('Test backend binding preservation check failed.');
  }
  await protectedAccess();
  console.log('::notice title=Test backend::Active '+deployed+'; rollback '+previous);
}catch(error){
  if(await active(test)!==previous){
    await api(workerPath(test)+'/deployments',{strategy:'percentage',versions:[{version_id:previous,percentage:100}]});
    if(await active(test)!==previous) throw Error('Test backend rollback was not confirmed.');
  }
  throw error;
}finally{
  if(JSON.stringify(await production())!==JSON.stringify(baseline)) throw Error('Production baseline changed.');
  console.log('::notice title=Production baseline::Worker versions match preflight.');
}

async function query(sql){
  const result=await api('/d1/database/'+db+'/query',{sql},{credential:d1Token});
  if(result?.length!==1||result[0].success!==true) throw Error('Test D1 probe operation failed.');
  return result[0].results;
}
let probeTable=false;
let scheduleAttempted=false;
let result;
try {
  await query('CREATE TABLE phase3_provider_probe (id INTEGER PRIMARY KEY CHECK(id=1), status TEXT NOT NULL, retried INTEGER NOT NULL DEFAULT 0)');
  probeTable=true;
  await query("INSERT INTO phase3_provider_probe (id,status) VALUES (1,'pending')");
  scheduleAttempted=true;
  await api(schedules,[{cron:'* * * * *'}],{method:'PUT'});
  const deadline=Date.now()+16*60000;
  while(Date.now()<deadline){
    const [row]=await query('SELECT status,retried FROM phase3_provider_probe WHERE id=1');
    if(row&&!['pending','running'].includes(row.status)){
      result=row;
      break;
    }
    await new Promise(resolve=>setTimeout(resolve,15000));
  }
}finally{
  try {
    if(scheduleAttempted){
      await api(schedules,[],{method:'PUT'});
      if((await api(schedules)).schedules?.length!==0) throw Error('Temporary test schedule cleanup was not confirmed.');
    }
  }finally{
    if(probeTable) await query('DROP TABLE phase3_provider_probe');
    if(JSON.stringify(await production())!==JSON.stringify(baseline)) throw Error('Production baseline changed during the probe.');
  }
}
if(!result) throw Error('The scheduled OpenAI probe did not finish.');
if(!/^(generated|not_configured|incomplete|empty|transport_or_invalid|http_[1-5][0-9]{2})$/.test(result.status)){
  throw Error('Unexpected OpenAI probe status.');
}
console.log('::notice title=Real OpenAI report probe::'+JSON.stringify(result));
if(result.status!=='generated') throw Error('Test OpenAI generation failed: '+result.status);
