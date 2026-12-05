import {readFileSync} from 'node:fs';

const host='security.alpine-eye.com';
const worker='alpine-eye-security-v135';
const backend='alpine-eye-security-api-v135';
const expected='08c6dc1a-734b-49c0-a98d-a63657e88d5b';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const config='staging/wrangler.v138-release.toml';
// Immutable upload from the successful upload step of run 47458115494.
const candidateVersion='d678fa67-e776-4a7a-a7ee-4aa4fa2682f6';
const candidateTag='alpine-v138-live-47458115494-1';

function verifyBuild(){
  const file=readFileSync(config,'utf8');
  const required=[
    'name = "'+worker+'"','main = "worker.mjs"','workers_dev = false',
    'preview_urls = false','keep_vars = true','directory = ".domain-assets"',
    'binding = "ASSETS"','run_worker_first = true','binding = "INTELLIGENCE"','service = "'+backend+'"'
  ];
  const lines=file.split('\n').map(line=>line.trim()).filter(line=>line && !line.startsWith('#'));
  const allowed=new Set([...required,'compatibility_date = "2026-12-01"','[assets]','[[services]]']);
  if(required.some(line=>lines.filter(value=>value===line).length!==1) || lines.some(line=>!allowed.has(line))){
    throw Error('Unexpected LIVE configuration. Nothing uploaded.');
  }
  const html=readFileSync('staging/.domain-assets/index.html','utf8');
  if(!html.includes('<meta name="alpine-eye-version" content="V138">')||
     !html.includes('<meta name="alpine-eye-partner-contact" content="">')||
     /mailto:[^"'\s]+@|@gmail\.com/i.test(html)||!html.includes('older')&&!html.includes('legacy AI beta is unavailable')){
    throw Error('Unexpected LIVE assets or partner configuration.');
  }
  const ai=JSON.parse(readFileSync('staging/.domain-assets/ai-config.json','utf8'));
  if(ai.mode!=='closed') throw Error('The generated LIVE AI profile must remain closed.');
}

async function main(){
  verifyBuild();
  if(process.argv[2]==='check') return;
  if(process.argv[2]!=='publish') throw Error('Unknown release operation.');
  const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer}=process.env;
  if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'')) throw Error('Protected environment configuration is incomplete.');
  const accountURL='https://api.cloudflare.com/client/v4/accounts/'+account;
  const workerPath='/workers/scripts/'+worker;
  async function api(path,method='GET',body){
    const response=await fetch(accountURL+path,{
      method,redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      ...(body?{body:JSON.stringify(body)}:{})
    });
    const payload=await response.json().catch(()=>null);
    if(!response.ok||!payload?.success) throw Error('Cloudflare '+method+' '+path.split('?')[0]+' failed (HTTP '+response.status+').');
    return payload.result;
  }
  async function active(){
    const versions=(await api(workerPath+'/deployments')).deployments?.[0]?.versions;
    if(versions?.length!==1||versions[0].percentage!==100||!uuid.test(versions[0].version_id)){
      throw Error('A single active Worker version is required for safe rollback.');
    }
    return versions[0].version_id;
  }
  async function checkRuntime(){
    const settings=await api(workerPath+'/settings');
    const bindings=settings?.bindings;
    const flags=['ALPINE_PRIVACY_PUBLIC','V138_OCCUPANCY_FEEDS_ENABLED','V138_AI_ENABLED'];
    if(!Array.isArray(bindings)||!bindings.some(item=>item.name==='INTELLIGENCE'&&item.type==='service'&&item.service===backend)||
      bindings.some(item=>item.name==='LEGACY_AI'||(flags.includes(item.name)&&!(item.type==='plain_text'&&item.text==='false')))){
      throw Error('LIVE bindings or feature flags differ from the reviewed closed profile.');
    }
    const ingress=await api(workerPath+'/subdomain');
    if(ingress?.enabled!==false||ingress.previews_enabled!==false) throw Error('LIVE Worker unexpectedly has direct or preview ingress.');
  }
  async function checkAccess(){
    for(const path of ['/','/sw.js','/v135.webmanifest','/datenschutz','/api/v135/staging/health','/api/v135-beta/health','/api/occupancy','/v135-stage/liveview/providers']){
      const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      const location=response.headers.get('location');
      await response.body?.cancel();
      if(response.status<300||response.status>=400||!location||new URL(location,'https://'+host).origin!==new URL(issuer).origin){
        throw Error('Cloudflare Access did not intercept '+path+' (HTTP '+response.status+').');
      }
    }
  }
  const before=await active();
  if(before!==expected) throw Error('LIVE version differs from the previously reviewed rollback baseline. Nothing uploaded.');
  const previous=await api(workerPath+'/versions/'+before);
  if(previous?.id!==before) throw Error('The rollback version could not be verified.');
  await checkRuntime();
  await checkAccess();
  console.log('::notice title=Rollback verified::Previous LIVE Worker version '+before+'; protected ingress and closed AI mode verified.');
  const candidate=await api(workerPath+'/versions/'+candidateVersion);
  // Some API versions omit annotations from the detailed resource response.
  const observedTag=candidate?.annotations?.['workers/tag']??candidate?.metadata?.annotations?.['workers/tag'];
  if(candidate?.id!==candidateVersion||(observedTag!==undefined&&observedTag!==candidateTag)||await active()!==before){
    throw Error('Uploaded version or rollback baseline could not be verified. Nothing activated.');
  }
  const version=candidate.id;
  const activate=version_id=>api(workerPath+'/deployments','POST',{strategy:'percentage',versions:[{version_id,percentage:100}]});
  try{
    await activate(version);
    if(await active()!==version) throw Error('Activation did not converge to the uploaded version.');
    await checkRuntime();
    await checkAccess();
  }catch(error){
    const current=await active();
    if(current===version){
      await activate(before);
      if(await active()!==before) throw Error('Rollback could not be confirmed.');
      await checkAccess();
      throw Error('V138 verification failed. Previous Worker version restored.');
    }
    if(current!==before) throw Error('Another version became active. Inspect Cloudflare deployment history.');
    throw error;
  }
  console.log('::notice title=V138 active::New LIVE Worker '+version+'; rollback version '+before+'. Eight anonymous ingress checks passed.');
}
main().catch(error=>{
  console.error('::error title=V138 LIVE release::'+(error.code||error.cause?'A Cloudflare or build operation failed.':error.message));
  process.exitCode=1;
});
