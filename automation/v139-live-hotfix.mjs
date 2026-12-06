const host='security.alpine-eye.com';
const backend='alpine-eye-security-api-v135';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const destinations=[
  ['Paris','FR','business'],['Winterthur','CH','family'],
  ['Faro','PT','outdoor'],['Lusaka','ZM','accessibility']
];

async function observeLive(token,account,fetcher){
  const end=Date.now();
  try{
    const response=await fetcher('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/observability/telemetry/query',{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      redirect:'error',signal:AbortSignal.timeout(10000),body:JSON.stringify({
        queryId:'v139-openai-live-diagnostics',view:'events',limit:100,dry:true,timeframe:{from:end-2*3600000,to:end},
        parameters:{filters:[{key:'$metadata.service',operation:'eq',type:'string',value:backend}]}
      })
    });
    if(!response.ok){console.log('::notice title=LIVE telemetry unavailable::HTTP '+response.status+'.');return;}
    const payload=await response.json();
    const rows=payload.result?.events?.events??payload.result?.events;
    const counts={};
    for(const row of Array.isArray(rows)?rows:[]){
      const event=JSON.stringify(row);
      const match=event.match(/"alpine_assistant_provider",([45][0-9]{2})(?=[,\]])|"alpine_report_provider","http_([45][0-9]{2})"/);
      if(match){const status=match[1]||match[2];counts[status]=(counts[status]??0)+1;}
    }
    console.log('::notice title=LIVE OpenAI backend logs::'+JSON.stringify(counts));
  }catch{console.log('::notice title=LIVE telemetry unavailable::Transport or invalid response.');}
}

export async function prepareHotfix({account,token,d1Token,email,key,model,audience,database,fetcher=fetch,api,
    assistantProvider,reportProvider,previousPayload}){
  if(!key)throw Error('The existing protected ALPINE_EYE_OPENAI_API_KEY is needed to run the real OpenAI checks.');
  if(!d1Token||!uuid.test(database??'')||!/^\S+@\S+\.\S+$/.test(email??''))throw Error('The protected account or D1 configuration is incomplete.');
  await observeLive(token,account,fetcher);

  const apps=await api('/access/apps?per_page=50');
  const exact=apps?.filter(app=>(app.domain===host||app.destinations?.some(item=>item.uri===host))&&app.aud===audience)??[];
  if(exact.length!==1||!uuid.test(exact[0].id??''))throw Error('The exact LIVE Access application did not match.');
  const policies=await api('/access/apps/'+exact[0].id+'/policies?per_page=50');
  const normal=value=>typeof value==='string'?value.trim().toLowerCase():'';
  if(!Array.isArray(policies)||policies.length>=50||!policies.some(policy=>policy.decision==='allow'&&
    policy.include?.some(rule=>normal(rule.email?.email)===normal(email)))){
    throw Error('The designated account was not explicitly listed in the LIVE Access allow policy.');
  }
  const users=await api('/access/users?'+new URLSearchParams({email,per_page:'50'}));
  const exactUsers=users?.filter(user=>normal(user.email)===normal(email))??[];
  if(exactUsers.length!==1||!uuid.test(exactUsers[0].id??''))throw Error('The designated LIVE Access subject was not unique.');
  const owner=exactUsers[0].id;
  const db=await api('/d1/database/'+database,{credential:d1Token});
  if(db?.uuid!==database||db.name==='alpine-eye-v138-test')throw Error('The bound LIVE database could not be confirmed.');
  async function query(sql){
    const result=await api('/d1/database/'+database+'/query',{credential:d1Token,method:'POST',body:{sql,params:[owner]}});
    if(result?.length!==1||result[0].success!==true||!Array.isArray(result[0].results))throw Error('The scoped PREMIUM query failed.');
    return result[0].results[0]?.tier;
  }
  const tier=await query('SELECT tier FROM entitlements WHERE owner=?');
  if(tier&&!['premium','basic'].includes(tier))throw Error('Unexpected existing entitlement.');
  console.log('::notice title=LIVE designated account::'+(tier??'no entitlement record'));

  const env={OPENAI_API_KEY:key,OPENAI_MODEL:model};
  const chat=(mode,region,country,question)=>({mode,region,country,question,lang:'en',live:true});
  const safety=chat('safety','Paris','France','Find an official travel safety source for visitors to Paris and give two practical checks.');
  try{
    const payload=previousPayload(safety,model);
    payload.instructions+=' Refer to this application as ALPINE EYE SECURITY.';
    const response=await fetcher('https://api.openai.com/v1/responses',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(50000)
    });
    const json=await response.json().catch(()=>null);
    const code=json?.error?.code;
    const allowed=['unsupported_parameter','unsupported_value','invalid_value','invalid_api_key','model_not_found',
      'insufficient_quota','rate_limit_exceeded','billing_hard_limit_reached','permission_denied'];
    console.log('::notice title=Previous production request replay::HTTP '+response.status+
      '; code '+(allowed.includes(code)?code:'unavailable')+'; status '+(['completed','incomplete','failed'].includes(json?.status)?json.status:'unavailable'));
  }catch{console.log('::notice title=Previous production request replay::Transport or timeout.');}

  const start=new Date(Date.now()+86400000).toISOString().slice(0,10);
  const end=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  // Use the same provider functions as the Worker. No app session or D1 report is created by these probes.
  const probes=[
    ['Safety-Bot Paris',()=>assistantProvider(safety,env,fetcher)],
    ['AE INTELLIGENCE Winterthur',()=>assistantProvider(chat('safety','Winterthur','Switzerland',
      'Find an official local source in Winterthur and describe two practical checks for a visitor.'),env,fetcher)],
    ['Travel briefing Faro',()=>assistantProvider(chat('briefing','Faro','Portugal',
      'Find an official source for visitors to Faro and give two practical preparation steps.'),env,fetcher)],
    ...destinations.map(([city,country,profile])=>['Report '+city,
      ()=>reportProvider({city,country,start,end,lang:'en'},profile,env,fetcher)])
  ];
  for(const [label,probe] of probes){
    const result=await probe();
    console.log('::notice title=OpenAI provider probe::'+JSON.stringify({label,model,status:result.status,
      code:result.code,parameter:result.parameter,webSearch:result.live===true}));
    if(result.status!=='generated')throw Error('Real OpenAI generation did not pass for '+label+'. No upload started.');
  }

  return async()=>{
    if(tier==='premium')return;
    const updated=await query("INSERT INTO entitlements(owner,tier) VALUES (?,'premium') ON CONFLICT(owner) DO UPDATE SET tier=excluded.tier RETURNING tier");
    if(updated!=='premium')throw Error('PREMIUM was not confirmed for the designated account.');
    console.log('::notice title=LIVE PREMIUM::Confirmed for the single designated account.');
  };
}
