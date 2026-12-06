const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const token=process.env.CLOUDFLARE_API_TOKEN;
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token) throw Error('Protected Cloudflare configuration is unavailable.');
const root='https://api.cloudflare.com/client/v4/accounts/'+account;
const live='security.alpine-eye.com';
async function read(label,path,report){
  try{
    const response=await fetch(root+path,{
      headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(15000)
    });
    const json=await response.json();
    if(!response.ok||json.success!==true){
      console.log(label+': unavailable (HTTP '+response.status+').');
      return;
    }
    console.log(label+': '+report(json.result,json.result_info));
  }catch{
    console.log(label+': unavailable.');
  }
}
const flags=['OPENAI_API_KEY','VAPID_PRIVATE_KEY','RESEND_API_KEY','ALERT_POLL_ENABLED','WEATHER_ENABLED','V138_AI_ENABLED'];
const runtime=(result)=>flags.map(name=>{
  const entry=result?.bindings?.find(binding=>binding.name===name);
  if(entry?.type==='plain_text' && ['true','false'].includes(entry.text)) return name+'='+entry.text;
  return name+' '+(entry?'configured':'not listed');
}).join(', ');
const requests=[
  read('LIVE Access','/access/apps?per_page=50',(apps,info)=>{
    if(!Array.isArray(apps)||info?.total_pages>1) return 'inventory incomplete.';
    const exact=apps.filter(app=>[app.domain,...(app.destinations??[]).map(d=>d.uri)].includes(live));
    if(exact.length!==1) return 'exact LIVE app could not be uniquely identified.';
    const duration=exact[0].session_duration;
    return 'exact LIVE app exists; session '+(/^\d+[mh]$/.test(duration??'')?duration:'duration unknown')+'.';
  }),
  read('LIVE Worker','/workers/scripts/alpine-eye-security-v135/deployments',result=>{
    const versions=result?.deployments?.[0]?.versions??[];
    return versions.map(({version_id,percentage})=>/^[a-f0-9-]{36}$/i.test(version_id)&&Number.isFinite(percentage)?
      version_id+' ('+percentage+'%)':'unknown').join(', ')||'active version unknown';
  }),
  read('LIVE Web flags','/workers/scripts/alpine-eye-security-v135/settings',runtime),
  read('LIVE backend flags','/workers/scripts/alpine-eye-security-api-v135/settings',runtime),
  read('Cloudflare RUM inventory','/rum/site_info/list?per_page=50',(sites,info)=>{
    if(!Array.isArray(sites)||info?.total_pages>1) return 'inventory incomplete.';
    if(!sites.every(site=>typeof site.host==='string')) return 'hostname shape unverified; check dashboard.';
    const matches=sites.filter(site=>[live,'*.alpine-eye.com','alpine-eye.com'].includes(site.host)||site.rules?.some(rule=>rule.host===live));
    return matches.length ? 'potentially applicable site entries: '+matches.length+'; confirm effective rules.' : 'no matching site entries in returned inventory.';
  })
];
await Promise.all(requests);
