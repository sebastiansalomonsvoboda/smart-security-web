// Read-only checks for the protected operator runner. Output excludes binding values and identities.
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer}=process.env;
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')){
  throw Error('Existing Cloudflare environment configuration is required.');
}
const testHost='v138-test.alpine-eye.com';
const testWorker='alpine-eye-security-v138-test';
const testBackend='alpine-eye-intelligence-v138-test';
const scope='https://api.cloudflare.com/client/v4/accounts/'+account;
async function api(path){
  const response=await fetch(scope+path,{
    headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(12000)
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||data?.success!==true) throw Error('Cloudflare inventory HTTP '+response.status);
  return data.result;
}

async function testInventory(){
  const worker='/workers/scripts/'+testWorker;
  const backend='/workers/scripts/'+testBackend;
  const [ingress,deployments,frontend,service]=await Promise.all([
    api(worker+'/subdomain'),api(worker+'/deployments'),api(worker+'/settings'),api(backend+'/settings')
  ]);
  const versions=deployments.deployments?.[0]?.versions;
  const previous=versions?.length===1&&versions[0].percentage===100?versions[0].version_id:null;
  const has=(name,type)=>service.bindings?.some(binding=>binding.name===name&&(!type||binding.type===type))===true;
  const flags={
    privateIngress:ingress.enabled===false&&ingress.previews_enabled===false,
    isolatedIntelligence:frontend.bindings?.some(binding=>binding.name==='INTELLIGENCE'&&binding.service===testBackend)===true,
    testReportStorage:frontend.bindings?.some(binding=>binding.name==='ALPINE_REPORT_STORAGE_KEYS'&&binding.type==='secret_text')===true,
    aiConfigured:has('OPENAI_API_KEY','secret_text')&&has('OPENAI_MODEL'),
    weatherConfigured:has('OPEN_METEO_API_KEY','secret_text')&&service.bindings?.some(binding=>
      binding.name==='WEATHER_ENABLED'&&binding.text==='true')===true
  };
  if(/^[a-f0-9-]{36}$/i.test(previous??''))flags.rollbackConfirmed=(await api(worker+'/versions/'+previous))?.id===previous;
  flags.anonymousAccess=true;
  for(const path of ['/','/app','/api/v135/entitlements','/app/report-storage','/travel-acceptance.html']){
    const response=await fetch('https://'+testHost+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const target=response.headers.get('Location');
    flags.anonymousAccess&&=response.status>=300&&response.status<400&&!!target&&
      new URL(target).origin===new URL(issuer).origin;
    await response.body?.cancel();
  }
  console.log(JSON.stringify({testWorker,previous,flags}));
  if(Object.keys(flags).length!==7||!Object.values(flags).every(Boolean))process.exitCode=1;
}
async function analyticsInventory(){
  try{
    const sites=await api('/rum/site_info/list?per_page=50');
    const domains=new Set(['security.alpine-eye.com',testHost,'alpine-eye.com','*.alpine-eye.com']);
    if(!Array.isArray(sites)||sites.length>=50||sites.some(site=>typeof site.host!=='string'))throw Error('Incomplete inventory');
    console.log(JSON.stringify({analyticsInventory:'read',matchingSites:sites.filter(site=>
      domains.has(site.host)||site.rules?.some(rule=>domains.has(rule.host))).length}));
  }catch{
    console.log(JSON.stringify({analyticsInventory:'unverified'}));
  }
}
await analyticsInventory();
await testInventory();
