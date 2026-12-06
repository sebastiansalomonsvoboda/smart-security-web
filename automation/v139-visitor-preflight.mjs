import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {PUBLIC_ASSETS,PUBLIC_PATHS} from '../staging/worker.mjs';
import {REPORT_STORAGE_PATH} from '../staging/report-storage.mjs';
import {VISITOR_FEED_CHECK_PATH,VISITOR_FEED_PATHS} from '../staging/visitor-feeds.mjs';

const host='security.alpine-eye.com';
const worker='alpine-eye-security-v135';
const previous='d65e8649-72d7-4201-ad9a-008be27f0b6c';
const directory='staging/.visitor-assets';
const config='staging/wrangler.v139-visitor.toml';

function verifyBuild(){
  const html=readFileSync(directory+'/visitor.html','utf8');
  const app=readFileSync(directory+'/index.html','utf8');
  const {build}=JSON.parse(readFileSync(directory+'/v135-config.json','utf8'));
  if(!/^[a-f0-9]{24}$/.test(build??'')||![html,app].every(page=>
    page.includes('name="alpine-eye-build" content="'+build+'"')&&page.includes('./v135.css?v='+build)
  )||!app.includes('./v135.js?v='+build)){
    throw Error('Browser build fingerprints do not match the delivered assets.');
  }
  if(!html.includes('content="V139"')||!html.includes('href="/app"')||
     !app.includes('href="/cdn-cgi/access/logout"')||
     html.includes('<body data-ae-protected-feeds>')||!app.includes('<body data-ae-protected-feeds>')||
     !html.includes('<meta name="alpine-eye-partner-contact" content="">')||
     /Cloudflare Access ·|static\.cloudflareinsights\.com|\/cdn-cgi\/rum/i.test(html+app)||
     !html.includes('id="ae-report-quarantine"')||
     /\blocalStorage\b|serviceWorker\.register|\bmailto:[^"'\s]+@|@gmail\.com/i.test(html.replace(/<script id="ae-report-quarantine">[^]*?<\/script>/,''))){
    throw Error('Public HTML audit did not pass.');
  }
  if(!app.includes("new URL('/api/v135/assistant/',location.origin)")||
     /function ss81Panel[^\n]*<form/.test(html)){
    throw Error('Online AI must be wired only in the protected app.');
  }
  if(JSON.parse(readFileSync(directory+'/ai-config.json','utf8')).mode!=='closed'){
    throw Error('Public build must keep online AI closed.');
  }
  for(const path of PUBLIC_ASSETS){
    if(path!=='/') readFileSync(directory+path);
  }
  if(PUBLIC_PATHS.length!==27||[REPORT_STORAGE_PATH,VISITOR_FEED_CHECK_PATH,...VISITOR_FEED_PATHS].some(path=>PUBLIC_PATHS.includes(path))){
    throw Error('The reviewed visitor exceptions do not contain the expected 27 public paths.');
  }
  const targets=readdirSync(directory,{recursive:true,withFileTypes:true});
  if(targets.some(entry=>entry.isSymbolicLink())) throw Error('Asset directory contains symlinks.');
  const lines=readFileSync(config,'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
  const expected=[
    'name = "'+worker+'"','main = "worker.mjs"','compatibility_date = "2026-12-01"',
    'workers_dev = false','preview_urls = false','keep_vars = true','[vars]',
    'ALPINE_PUBLIC_BROWSE = "true"','ALPINE_ACCOUNT_REPORT_STORAGE = "true"','V138_OCCUPANCY_FEEDS_ENABLED = "true"',
    '[assets]','directory = ".visitor-assets"','binding = "ASSETS"','run_worker_first = true',
    '[[services]]','binding = "INTELLIGENCE"','service = "alpine-eye-security-api-v135"',
    '[[ratelimits]]','name = "VISITOR_OCCUPANCY_LIMIT"','namespace_id = "13920261205"',
    '[ratelimits.simple]','limit = 30','period = 60'
  ];
  if(lines.length!==expected.length||expected.some(line=>lines.filter(s=>s===line).length!==1)){
    throw Error('Unexpected visitor Worker configuration.');
  }
}
async function main(){
  const mode=process.argv[2];
  if(mode==='paths'){
    process.stdout.write(JSON.stringify(PUBLIC_PATHS.map(path_pattern=>({path_pattern,behavior:'public'})),null,2)+'\n');
    return;
  }
  if(mode==='probe'){
    const base='https://'+host;
    for(const path of PUBLIC_PATHS){
      const response=await fetch(base+path,{
        method:path==='/'||path==='/api/occupancy'?'GET':'HEAD',
        redirect:'manual',signal:AbortSignal.timeout(12000)
      });
      if(response.status!==200)throw Error('Public path '+path+' did not return HTTP 200.');
      if(path==='/'&&!(await response.text()).includes('id="ae-visitor-session"'))throw Error('Unexpected visitor home.');
      if(path==='/api/occupancy'){
        const data=await response.json();
        if(data?.version!==2||!data.entries)throw Error('Aggregate response has the wrong schema.');
      }
    }
    const issuer=process.env.ACCESS_ISSUER;
    if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')) throw Error('Access issuer required.');
    for(const path of ['/app',REPORT_STORAGE_PATH,VISITOR_FEED_CHECK_PATH,...VISITOR_FEED_PATHS,'/api/v135/staging/health','/api/v135-beta/health','/api/v135/assistant/health','/api/v135/assistant/ask','/v135-stage/liveview/providers','/admin','/datenschutz','/api/occupancy/']){
      const response=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(12000)});
      const location=response.headers.get('location');
      await response.body?.cancel();
      if(response.status<300||response.status>=400||!location||new URL(location,base).origin!==new URL(issuer).origin){
        throw Error('Private path '+path+' is missing its expected Access challenge.');
      }
    }
    console.log(PUBLIC_PATHS.length+' public HTTPS 200 responses and eleven protected Access challenges verified.');
    return;
  }
  verifyBuild();
  if(mode==='check')return;
  if(mode!=='feed-hotfix')throw Error('Unexpected visitor release operation.');
  const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer,GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt}=process.env;
  if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')||
     !/^\d+$/.test(run??'')||!/^\d+$/.test(attempt??'')) throw Error('Protected Cloudflare scope is incomplete.');
  async function api(path,method='GET',body){
    const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
      method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(15000),
      ...(body?{body:JSON.stringify(body)}:{})
    });
    const data=await response.json().catch(()=>null);
    if(!response.ok||!data?.success) throw Error('Cloudflare read preflight rejected (HTTP '+response.status+').');
    return data.result;
  }
  const base='/workers/scripts/'+worker;
  async function active(){
    const current=(await api(base+'/deployments')).deployments?.[0]?.versions;
    if(current?.length!==1||current[0].percentage!==100) throw Error('LIVE does not have one active version.');
    return current[0].version_id;
  }
  if(await active()!==previous) throw Error('The pinned rollback version is not the sole active deployment.');
  const baseline=await api(base+'/versions/'+previous);
  if(baseline?.id!==previous) throw Error('The pinned rollback version could not be confirmed.');
  if((baseline.annotations?.['workers/tag']??baseline.metadata?.annotations?.['workers/tag'])!=='alpine-v139-visitor-47568319441-1'){
    throw Error('The active visitor rollback version does not match its reviewed tag.');
  }
  const subdomain=await api(base+'/subdomain');
  if(subdomain?.enabled!==false||subdomain.previews_enabled!==false){
    throw Error('Unexpected workers.dev or Preview ingress. Nothing activated.');
  }

  // Script settings can reflect the last upload. Deployment identity and
  // immutable version resources are the source of truth for traffic.
  function checkVersionBindings(bindings){
    const label='Reviewed visitor version';
    if(!Array.isArray(bindings))throw Error(label+' has no readable version bindings.');
    const requiredBackend=bindings.filter(item=>item.name==='INTELLIGENCE');
    if(requiredBackend.length!==1||requiredBackend[0].type!=='service'||
       requiredBackend[0].service!=='alpine-eye-security-api-v135'){
      throw Error(label+' does not have the expected private backend binding.');
    }
    const unsafe=['V138_AI_ENABLED','ALPINE_PRIVACY_PUBLIC'];
    if(bindings.some(item=>item.name==='LEGACY_AI'||item.name==='LEGACY_AI_BETA_CODE'||
       (unsafe.includes(item.name)&&!(item.type==='plain_text'&&item.text==='false')))){
      throw Error(label+' has unexpected AI or privacy bindings.');
    }
    const publicFlags=bindings.filter(item=>item.name==='ALPINE_PUBLIC_BROWSE');
    if(publicFlags.length!==1||publicFlags.some(item=>item.type!=='plain_text'||item.text!=='true')){
      throw Error(label+' has an invalid visitor flag.');
    }
    if(!bindings.some(item=>item.name==='VISITOR_OCCUPANCY_LIMIT')){
      throw Error(label+' lacks the visitor rate limiter.');
    }
    if(bindings.filter(binding=>binding.name==='ALPINE_REPORT_STORAGE_KEYS'&&binding.type==='secret_text').length!==1||
       bindings.filter(binding=>binding.name==='ALPINE_ACCOUNT_REPORT_STORAGE'&&binding.type==='plain_text'&&binding.text==='true').length!==1){
      throw Error(label+' has no confirmed report-storage bindings.');
    }
  }
  checkVersionBindings(baseline.resources?.bindings);
  const accessApps=await api('/access/apps?per_page=50');
  const exact=accessApps?.filter(app=>app.domain===host||app.destinations?.some(destination=>destination.uri===host));
  if(exact?.length!==1||!exact[0].aud) throw Error('Exact protected Access application or audience not found.');
  async function protectedAccess(){
  for(const path of ['/','/app',REPORT_STORAGE_PATH,VISITOR_FEED_CHECK_PATH,...VISITOR_FEED_PATHS,'/api/occupancy','/api/v135/staging/health','/api/v135-beta/health','/api/v135/assistant/health','/api/v135/assistant/ask','/v135-stage/liveview/providers']){
    const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const target=response.headers.get('location');
    await response.body?.cancel();
    if(response.status<300||response.status>=400||!target||new URL(target).origin!==new URL(issuer).origin){
      throw Error('Access did not intercept '+path+'.');
    }
  }
  }
  await protectedAccess();
  console.log('::notice title=Rollback verified::'+previous+' remains active. Existing Access audience and protected paths observed.');
  const uploadTag='alpine-v139-visitor-'+run+'-'+attempt;
  async function upload(){
    const args=['--yes','wrangler@4.170.0','versions','upload','--tag',uploadTag,'--config',config];
    const env={...process.env,NO_COLOR:'1'};
    delete env.ALPINE_REPORT_STORAGE_KEYS;
    let output;
    try{
      // Wrangler inherits deployed secrets. Supply no values or secret files.
      output=execFileSync('npx',args,{encoding:'utf8',stdio:['ignore','pipe','ignore'],env});
    }catch{throw Error('The scoped Worker version upload failed.');}
    const id=output.match(/^Worker Version ID: ([a-f0-9-]{36})\s*$/im)?.[1];
    if(!id||await active()!==previous) throw Error('Upload ID or unchanged LIVE version could not be confirmed.');
    console.log('::notice title=Visitor build uploaded::'+id+' ('+uploadTag+'). Previous Worker still serves traffic.');
    return id;
  }
  const version=await upload();
  const tag=uploadTag;
  if(!/^[a-f0-9-]{36}$/i.test(version??'')||!/^alpine-v139-visitor-[0-9]+-[0-9]+$/.test(tag??'')){
    throw Error('A reviewed upload version and its exact tag are required.');
  }
  const details=await api(base+'/versions/'+version);
  checkVersionBindings(details?.resources?.bindings);
  if(details?.id!==version||version===previous||
     (details.annotations?.['workers/tag']??details.metadata?.annotations?.['workers/tag'])!==tag||
     await active()!==previous) throw Error('Reviewed upload identity or LIVE baseline could not be confirmed.');
  const activate=id=>api(base+'/deployments','POST',{strategy:'percentage',versions:[{version_id:id,percentage:100}]});
  console.log('::notice title=Upload identity verified::Candidate '+version+' matches the reviewed tag, backend and rate-limit check.');
  try{
    await activate(version);
    if(await active()!==version)throw Error('Selected version did not activate.');
    await protectedAccess();
    const currentIngress=await api(base+'/subdomain');
    if(currentIngress?.enabled!==false||currentIngress.previews_enabled!==false)throw Error('Unexpected ingress after activation.');
  }catch(error){
    if(await active()===version){
      await activate(previous);
      if(await active()!==previous)throw Error('Rollback confirmation failed.');
      await protectedAccess();
    }
    throw error;
  }
  console.log('::notice title=Visitor Worker active behind Access::'+version+' is active. Public paths are still protected at the edge.');
  try{
    const sites=await api('/rum/site_info/list?per_page=50');
    const domains=[host,'alpine-eye.com','*.alpine-eye.com'];
    if(!Array.isArray(sites)||sites.length>=50||sites.some(site=>typeof site.host!=='string')){
      throw Error('Web Analytics inventory incomplete.');
    }
    const matching=sites.filter(site=>domains.includes(site.host)||site.rules?.some(rule=>domains.includes(rule.host)));
    console.log('::notice title=Web Analytics inventory::'+(matching.length?
      'Potentially applicable site entries found. Confirm effective rules before opening public paths.':
      'No matching account inventory entry returned. Verify the effective policy and browser beacon before opening.'));
  }catch{
    console.log('::warning title=Web Analytics unverified::Cloudflare read access or a complete result was unavailable. Confirm in the dashboard before opening public paths.');
  }
}
main().catch(error=>{
  console.error('::error title=V139 visitor preflight::'+(error.code||error.cause?'A scoped operation failed.':error.message));
  process.exitCode=1;
});
