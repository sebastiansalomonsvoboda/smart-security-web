import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const worker='alpine-eye-legacy-beta-v135';
const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const token=process.env.CLOUDFLARE_API_TOKEN;
const config='wrangler.security-beta.toml';
const dry=process.argv[2]==='--validate';
const source=readFileSync('backend/'+config,'utf8');
for(const [key,value] of Object.entries({
  name:'"'+worker+'"',main:'"worker.security-beta.mjs"',workers_dev:'false',
  preview_urls:'false',MODE:'"closed"'
})){
  const section=key==='MODE'?source:source.split('[vars]',1)[0];
  const lines=section.split('\n').filter(line=>new RegExp('^\\s*'+key+'\\s*=').test(line));
  if(lines.length!==1 || lines[0].trim()!==key+' = '+value) throw Error('Unexpected private worker configuration.');
}
if(/^\s*(routes?|zone_id|zone_name)\s*=|^\s*\[\[?\s*(env|triggers|routes?)\b/m.test(source)){
  throw Error('Private worker configuration has an ingress or schedule.');
}

const temporary=mkdtempSync(join(tmpdir(),'v138-ai-'));
try{
  const wrangler=(...args)=>execFileSync('npx',['--yes','wrangler@4.170.0',...args,'--config',config],{
    cwd:'backend',stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false'}
  });
  if(dry){
    wrangler('deploy','--dry-run','--outdir',temporary);
  }else{
    if(!/^[a-f0-9]{32}$/i.test(account??'')||!token) throw Error('Protected Cloudflare credentials are unavailable.');
    const root='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers';
    async function read(path){
      return fetch(root+path,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(15000)});
    }
    const path='/scripts/'+worker;
    const existing=await read(path+'/settings');
    if(existing.status!==404) throw Error('Expected a new private worker. Existing workers are never overwritten by this operation.');
    wrangler('deploy');
    const ingress=await read(path+'/subdomain');
    const settings=await read(path+'/settings');
    const deployment=await read(path+'/deployments');
    const hostname=(await ingress.json()).result;
    const bindings=(await settings.json()).result?.bindings;
    const versions=(await deployment.json()).result?.deployments?.[0]?.versions;
    if(!ingress.ok||hostname?.enabled!==false||hostname?.previews_enabled!==false||
       !settings.ok||!bindings?.some(binding=>binding.name==='QUOTA'&&binding.type==='durable_object_namespace')||
       !bindings.some(binding=>binding.name==='MODE'&&binding.type==='plain_text'&&binding.text==='closed')||
       !deployment.ok||versions?.length!==1||versions[0].percentage!==100){
      throw Error('Private worker settings or active version could not be verified.');
    }
    console.log('Private V138 KI worker active in closed mode. Worker version: '+versions[0].version_id);
  }
}finally{
  rmSync(temporary,{recursive:true,force:true});
}
