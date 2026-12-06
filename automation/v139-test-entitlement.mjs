const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const token=process.env.CLOUDFLARE_API_TOKEN;
const d1Token=process.env.V138_D1_TOKEN;
const email=process.env.ACCESS_EMAIL?.trim().toLowerCase();
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const host='v138-test.alpine-eye.com';
const front='alpine-eye-security-v138-test';
const backend='alpine-eye-intelligence-v138-test';
if(!/^[a-f0-9]{32}$/i.test(account??'')||!token||!d1Token||
   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email??'')){
  throw Error('Protected test account configuration unavailable.');
}

async function request(path,{credential=token,body}={}){
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
    method:body?'POST':'GET',
    headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(15000),
    ...(body&&{body:JSON.stringify(body)})
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||data?.success!==true){
    throw Error('Cloudflare '+path.split('/').filter(part=>!uuid.test(part)&&!part.includes('?')).join('/')+' HTTP '+response.status);
  }
  return data;
}
async function settings(name){
  return (await request('/workers/scripts/'+name+'/settings')).result.bindings;
}
async function list(path,query={}){
  const result=[];
  for(let page=1;page<=20;page++){
    const params=new URLSearchParams({...query,page:String(page),per_page:'50'});
    const {result:rows,result_info:info}=await request(path+'?'+params);
    if(!Array.isArray(rows)) throw Error('Unexpected inventory response.');
    result.push(...rows);
    if(info?.total_pages<=page||rows.length<50) return result;
  }
  throw Error('Access inventory is incomplete.');
}
const [web,test,live,apps]=await Promise.all([
  settings(front),settings(backend),settings('alpine-eye-security-api-v135'),list('/access/apps')
]);
const configured=(bindings,name,type)=>bindings.some(item=>item.name===name&&item.type===type);
console.log('::notice title=Test provider bindings::'+JSON.stringify({
  openAIKey:configured(test,'OPENAI_API_KEY','secret_text'),
  openAIModel:test.some(item=>item.name==='OPENAI_MODEL'&&(item.type==='secret_text'||typeof item.text==='string'&&!!item.text.trim())),
  openMeteoKey:configured(test,'OPEN_METEO_API_KEY','secret_text'),
  weatherEnabled:test.some(item=>item.name==='WEATHER_ENABLED'&&item.text==='true')
}));
const testDb=test.find(item=>item.name==='DB'&&item.type==='d1')?.id;
const liveDbs=live.filter(item=>item.type==='d1').map(item=>item.id);
if(!web.some(item=>item.name==='INTELLIGENCE'&&item.type==='service'&&item.service===backend)||
   !uuid.test(testDb??'')||!liveDbs.length||liveDbs.some(id=>!uuid.test(id??'')||id===testDb)){
  throw Error('Isolated test database could not be verified.');
}
const {result:database}=await request('/d1/database/'+testDb,{credential:d1Token});
if(database?.uuid!==testDb||database?.name!=='alpine-eye-v138-test') throw Error('Unexpected test database.');

const candidates=apps.filter(app=>app.domain===host||(app.destinations??[]).some(d=>d.uri===host));
if(candidates.length!==1||!uuid.test(candidates[0].id??'')) throw Error('Exact test Access app could not be verified.');
const policies=await list('/access/apps/'+candidates[0].id+'/policies');
if(!policies.some(policy=>policy.decision==='allow'&&policy.include?.some(rule=>
  rule.email?.email?.trim().toLowerCase()===email))){
  throw Error('Protected test account is absent from the test app email policy.');
}
const users=(await list('/access/users',{email})).filter(user=>user.email?.trim().toLowerCase()===email);
if(users.length!==1||!uuid.test(users[0].id??'')) throw Error('Unique test Access subject could not be verified.');
async function query(sql,params){
  const {result}=await request('/d1/database/'+testDb+'/query',{credential:d1Token,body:{sql,params}});
  if(result?.length!==1||result[0].success!==true) throw Error('Test entitlement query failed.');
  return result[0].results;
}
const subject=users[0].id;
await query("INSERT INTO entitlements(owner,tier) VALUES (?, 'premium') ON CONFLICT(owner) DO UPDATE SET tier=excluded.tier WHERE tier<>excluded.tier",[subject]);
const rows=await query('SELECT tier FROM entitlements WHERE owner=?',[subject]);
if(rows?.length!==1||rows[0].tier!=='premium') throw Error('The test PREMIUM entitlement was not confirmed.');
console.log('::notice title=Protected test entitlement::PREMIUM verified for the configured Access test account.');

const period=new Date().toISOString().slice(0,7);
for(const feature of ['report','report_ai_attempt']){
  const result=await query(`SELECT
    COALESCE((SELECT n FROM usage WHERE owner=? AND period=? AND feature=?),0) AS accountUsed,
    COALESCE((SELECT n FROM global_usage WHERE period=? AND feature=?),0) AS globalUsed`,
    [subject,period,feature,period,feature]);
  console.log('::notice title=Test AI quota::'+JSON.stringify({feature,...result[0]}));
}
const inFlight=await query(`SELECT COUNT(*) AS globalActive,
  COUNT(CASE WHEN owner=? THEN 1 END) AS accountActive
  FROM report_jobs WHERE period=? AND generated IS NULL AND expires>?`,
  [subject,period,Date.now()]);
console.log('::notice title=Test report reservations::'+JSON.stringify(inFlight[0]));
