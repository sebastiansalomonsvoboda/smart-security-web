import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';

const baseline=process.env.ALPINE_AUTO_BASELINE;
const automaticFile='v135.css';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
function checkChanges(){
  if(!/^[a-f0-9]{40}$/.test(baseline??'')) throw Error('A reviewed automatic-release baseline is required.');
  git('merge-base','--is-ancestor',baseline,'HEAD');
  const paths=git('diff','--no-renames','--name-only','-z',baseline,'HEAD').split('\0').filter(Boolean);
  if(paths.some(path=>path!==automaticFile)) {
    throw Error('Change requires protected review. Use the manual deployment workflow.');
  }
}
const app=JSON.parse(readFileSync(new URL('./alpine-eye.json',import.meta.url)));
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
async function publish(){
  const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token,ACCESS_ISSUER:issuer,GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt}=process.env;
  if (!/^[a-f0-9]{32}$/i.test(account??'') || !token || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/.test(issuer??'') ||
      !/^\d+$/.test(run??'') || !/^\d+$/.test(attempt??'')) throw Error('Automatic environment configuration incomplete.');
  const reviewedVersion=process.env.ALPINE_AUTO_BASELINE_VERSION;
  if(!uuid.test(reviewedVersion??'')) throw Error('The reviewed Cloudflare baseline version is required.');
  const tagPrefix='alpine-auto-'+baseline+'-';
  const apiRoot='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers';
  const base=apiRoot+'/scripts/'+app.worker;
  async function api(path,method='GET',body,root=base){
    const response=await fetch(root+path,{method,redirect:'error',signal:AbortSignal.timeout(20000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      ...(body===undefined?{}:{body:JSON.stringify(body)})});
    const data=await response.json().catch(()=>null);
    if(!response.ok||!data?.success) throw Error('Worker version API failed (HTTP '+response.status+').');
    return data.result;
  }
  async function ingress(){
    for(const path of ['/','/sw.js','/v135.webmanifest','/api/v135/staging/health','/api/occupancy','/v135-stage/liveview/providers']){
      const response=await fetch('https://'+app.hostname+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      const target=response.headers.get('location');
      await response.body?.cancel();
      if(response.status<300 || response.status>=400 || !target ||
          new URL(target,'https://'+app.hostname).origin!==new URL(issuer).origin) throw Error('Access check failed for '+path+'.');
    }
  }
  async function current(){
    const latest=(await api('/deployments')).deployments?.[0]?.versions;
    if(latest?.length!==1 || latest[0].percentage!==100 || !uuid.test(latest[0].version_id)) {
      throw Error('A single active Worker version is required for automatic rollback.');
    }
    return latest[0].version_id;
  }
  const activate=version=>api('/deployments','POST',{
    strategy:'percentage',versions:[{version_id:version,percentage:100}]
  });
  await ingress();
  const previous=await current();
  if(previous!==reviewedVersion){
    const deployed=await api('/versions/'+previous);
    if(!new RegExp('^'+tagPrefix+'[0-9]+-[0-9]+$').test(deployed?.annotations?.['workers/tag']??'')){
      throw Error('Active Worker belongs to another release baseline. Protected review is required.');
    }
  }
  const profile=process.env.ALPINE_AUTO_PROFILE||'legacy';
  if(!['legacy','v138'].includes(profile)) throw Error('Unknown automatic build profile.');
  const config=profile==='v138' ? readFileSync('staging/wrangler.v138-release.toml','utf8') :
    readFileSync('staging/wrangler.security.toml','utf8').replace(
      /^service = "smart-security-intelligence-staging"$/m,'service = '+JSON.stringify(app.backend));
  if(!config.includes('service = '+JSON.stringify(app.backend))) throw Error('Worker binding template changed.');
  if(profile==='v138' && !['.domain-ai-assets','alpine-eye-legacy-beta-v135','V138_AI_ENABLED = "true"']
    .every(value=>config.includes(value))) throw Error('The approved V138 AI profile is incomplete.');
  const generated='staging/wrangler.auto.generated.toml';
  writeFileSync(generated,config,{flag:'wx'});
  const tag=tagPrefix+run+'-'+attempt;
  execFileSync('npx',['--yes','wrangler@4.170.0','versions','upload','--tag',tag,'--config',generated],{stdio:'inherit'});
  const versions=await api('/versions?per_page=10','GET',undefined,apiRoot+'/workers/'+app.worker);
  const next=Array.isArray(versions) ? versions.filter(item=>item.annotations?.['workers/tag']===tag) : null;
  if(next?.length!==1 || !uuid.test(next[0].id) || await current()!==previous) throw Error('Uploaded version or rollback baseline could not be verified.');
  try {
    await activate(next[0].id);
    await ingress();
    if(await current()!==next[0].id) throw Error('Active version differs from the tested release.');
    console.log('Automatic release active. Version '+next[0].id+'; rollback '+previous+'.');
  } catch {
    const active=await current();
    if(active===next[0].id){
      await activate(previous);
      await ingress();
      if(await current()!==previous) throw Error('Rollback against the previous version could not be verified.');
      throw Error('Automatic release failed its checks and was rolled back.');
    }
    if(active!==previous) throw Error('Another release is active; manual review is required.');
    throw Error('Automatic release failed; the previous version is still active.');
  }
}

try {
  checkChanges();
  if(process.argv[2]==='publish') await publish();
  else if(process.argv[2]!=='check') throw Error('Unknown operation.');
} catch(error){
  // Only fixed diagnostic text is emitted; do not expose native HTTP or command details.
  const message=error.name==='Error' && !error.code && !error.cause && !error.input
    ? error.message : 'Automatic release stopped; inspect the scoped job status.';
  console.error(message);
  process.exitCode=1;
}
