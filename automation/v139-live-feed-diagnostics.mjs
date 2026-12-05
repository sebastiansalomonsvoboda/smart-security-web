// Read-only Cloudflare diagnostics. Never output raw events, URLs or headers.
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer}=process.env;
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')){
  throw Error('Protected diagnostic scope is incomplete');
}
const host='https://security.alpine-eye.com';
const web='alpine-eye-security-v135';
const backend='alpine-eye-security-api-v135';
const routes=['/app','/app/report-storage','/api/v139/places','/api/news-rss','/api/v135/staging/access','/api/v135/staging/health'];
const prefix='https://api.cloudflare.com/client/v4/accounts/'+account;
async function cf(path,body){
  const response=await fetch(prefix+path,{
    method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(20000),...(body?{body:JSON.stringify(body)}:{})
  });
  const payload=await response.json().catch(()=>null);
  return {status:response.status,result:payload?.success?payload.result:null};
}
function pathname(value){
  if(typeof value!=='string')return null;
  try{return new URL(value,host).pathname;}catch{return null;}
}
async function reportVersion(service){
  const {status,result}=await cf('/workers/scripts/'+service+'/deployments');
  if(!result){console.log(service+' deployments HTTP '+status);return;}
  const versions=result.deployments?.[0]?.versions??[];
  for(const version of versions){
    if(/^[a-f0-9-]{36}$/i.test(version.version_id)&&Number.isFinite(version.percentage)){
      console.log(service+' active version '+version.version_id+' ('+version.percentage+'%)');
    }
  }
  const settings=await cf('/workers/scripts/'+service+'/settings');
  const logs=settings.result?.observability?.logs;
  console.log(service+' invocation logs: '+(logs?.enabled===true?'enabled':logs?.enabled===false?'disabled':'not reported')+
    '; request events: '+(typeof logs?.invocation_logs==='boolean'?String(logs.invocation_logs):'not reported'));
}
async function logStatuses(service,path){
  // iPhone test was at 19:00 CET. Corrected deployment completed at 17:32 UTC.
  const timeframe={from:Date.parse('2026-12-05T17:50:00Z'),to:Math.min(Date.now(),Date.parse('2026-12-05T18:15:00Z'))};
  const result=await cf('/workers/observability/telemetry/query',{
    queryId:'v139-live-feed-read-only',timeframe,view:'events',limit:200,dry:true,
    parameters:{filters:[
      {key:'$metadata.service',operation:'eq',type:'string',value:service},
      {key:'$workers.event.request.url',operation:'includes',type:'string',value:path}
    ]}
  });
  const events=result.result?.events?.events??result.result?.events;
  if(!Array.isArray(events)){
    console.log(service+' '+path+' telemetry HTTP '+result.status+'; event data unavailable');
    return;
  }
  const counts=new Map();
  for(const row of events){
    const event=row.$workers?.event;
    if(pathname(event?.request?.url)!==path)continue;
    const code=event.response?.status;
    const key=Number.isInteger(code)&&code>=100&&code<600?String(code):'status absent';
    counts.set(key,(counts.get(key)??0)+1);
  }
  console.log(service+' '+path+' observed status counts '+JSON.stringify(Object.fromEntries(counts)));
}
async function accessStatus(path){
  const response=await fetch(host+path,{redirect:'manual',signal:AbortSignal.timeout(12000)});
  const location=response.headers.get('location');
  const challenged=response.status>=300&&response.status<400&&!!location&&new URL(location,host).origin===new URL(issuer).origin;
  await response.body?.cancel();
  console.log('Anonymous '+pathname(path)+' HTTP '+response.status+'; expected Access redirect: '+challenged);
}
await Promise.all([
  reportVersion(web),reportVersion(backend),
  ...routes.map(path=>logStatuses(path==='/api/v135/staging/access'||path==='/api/v135/staging/health'?backend:web,path)),
  ...['/app','/app/report-storage','/api/v139/places?provider=open-meteo&q=London&lang=de',
    '/api/v139/places?provider=photon&q=London&lang=en','/api/news-rss?source=published'].map(accessStatus)
].map(operation=>operation.catch(()=>console.log('A scoped Cloudflare diagnostic request failed.'))));
