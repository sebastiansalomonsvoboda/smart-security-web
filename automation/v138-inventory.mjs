const account=process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token=process.env.CLOUDFLARE_API_TOKEN?.trim();
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token) throw Error('Missing Cloudflare runner configuration.');
const root='https://api.cloudflare.com/client/v4/accounts/'+account;
const note=(title,message)=>console.log('::notice title='+title+'::'+message);
const uuid=/^[0-9a-f-]{36}$/i;
async function read(path){
  try {
    const response=await fetch(root+path,{
      redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token}
    });
    const body=await response.json();
    return response.ok && body.success ? {ok:true,value:body.result} : {ok:false,status:response.status};
  } catch {return {ok:false,status:'unreachable'};}
}
const related=['app','smart-security-ai','liveview','alpine-eye-security-v135','alpine-eye-security-api-v135',
  'smart-security-intelligence-staging','alpine-eye-legacy-beta-v135','alpine-eye-security-v138-test'];
const dbs=new Set();
let complete=true;
for(const name of related){
  const prefix='/workers/scripts/'+name;
  const deployments=await read(prefix+'/deployments');
  const settings=await read(prefix+'/settings');
  if(!deployments.ok || !settings.ok){
    note(name,'Worker inventory unavailable ('+(deployments.ok?'deployment OK':deployments.status)+
      ', '+(settings.ok?'settings OK':settings.status)+').');
    if(['app','alpine-eye-security-v135','alpine-eye-security-api-v135'].includes(name)) complete=false;
    continue;
  }
  const current=deployments.value?.deployments?.[0]?.versions??[];
  const versions=current.filter(item=>uuid.test(item.version_id) && Number.isFinite(item.percentage));
  if(!versions.length && ['app','alpine-eye-security-v135','alpine-eye-security-api-v135'].includes(name)) complete=false;
  const bindings=Array.isArray(settings.value?.bindings)?settings.value.bindings:[];
  for(const binding of bindings){
    if(binding.type==='d1' && uuid.test(binding.id??'')) dbs.add(binding.id);
  }
  const present=key=>bindings.some(row=>row.name===key && row.type==='secret_text')?'present':'not confirmed';
  note(name,'Active versions: '+(versions.map(item=>item.version_id+' ('+item.percentage+'%)').join(', ')||'unknown')+
    '. AI provider secret: '+present('OPENAI_API_KEY')+'; private gateway secret: '+present('LEGACY_AI_BETA_CODE')+'.');
}
const stage=await read('/d1/database?name=smart-security-v135-staging');
const match=stage.ok && Array.isArray(stage.value)?stage.value.filter(db=>db.name==='smart-security-v135-staging'):[];
if(match.length===1 && uuid.test(match[0].uuid)) dbs.add(match[0].uuid);
else complete=false;
const timestamp=new Date().toISOString();
let recovered=0;
for(const id of dbs){
  const point=await read('/d1/database/'+id+'/time_travel/bookmark?timestamp='+encodeURIComponent(timestamp));
  if(point.ok && typeof point.value?.bookmark==='string' && point.value.bookmark) recovered++;
}
note('D1 recovery points',recovered+' of '+dbs.size+' databases verified for '+timestamp+
  '. Bookmarks and database IDs are withheld. Recover by D1 Time Travel and timestamp within retention.');
if(!complete || recovered!==dbs.size){
  console.error('::error title=V138 inventory incomplete::One or more required recovery points could not be verified.');
  process.exitCode=1;
}
