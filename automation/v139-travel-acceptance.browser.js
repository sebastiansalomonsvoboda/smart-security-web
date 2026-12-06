async function verifyTravelReport() {
  const host=location.hostname;
  const staging=host==='v138-test.alpine-eye.com';
  if(!staging&&host!=='security.alpine-eye.com') throw Error('Unexpected host');
  const output={host,checks:{}};
  async function check(name,path,body){
    try{
      const response=await fetch(path,{
        ...(body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
        credentials:'same-origin',cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(50000)
      });
      const data=await response.json().catch(()=>null);
      const reason=['premium_required','origin','unauthenticated','human_identity_required','not_ready',
        'provider','limit','invalid','report_pending','staging_access','staging_unavailable'].includes(data?.error)?data.error:null;
      output.checks[name]={status:response.status,...(reason&&{reason}),...(response.type==='opaqueredirect'&&{accessRedirect:true})};
      return {data,status:response.status};
    }catch(error){
      output.checks[name]={reason:error?.name==='TimeoutError'?'timeout':'transport'};
      return {};
    }
  }
  const {status:access}=await check('access','/api/v135/staging/access');
  const {data:plan}=await check('entitlements','/api/v135/entitlements');
  if(['basic','premium'].includes(plan?.tier))output.checks.entitlements.tier=plan.tier;
  if(staging&&access===204&&['basic','premium'].includes(plan?.tier)){
    const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
    const dates={start:tomorrow,end:tomorrow};
    const {data:health}=await check('backend','/api/v135/staging/health');
    output.checks.backend.aiConfigured=health?.ai===true;
    const {data:assistant}=await check('assistant','/api/v135/assistant/ask',{
      mode:'safety',lang:'en',question:'How can I prepare for unfamiliar public transit after dark?',live:false,consent:true
    });
    const assistantTime=Date.parse(assistant?.checked_at);
    output.checks.assistant.generated=Array.isArray(assistant?.parts)&&assistant.parts.some(part=>
      typeof part?.text==='string'&&part.text.trim().length>0)&&
      Number.isFinite(assistantTime)&&Date.now()-assistantTime<120000&&assistantTime<=Date.now()+10000;

    const {data:weather}=await check('weather','/api/v135/weather',{...dates,lat:51.507,lon:-0.128});
    output.checks.weather.numeric=weather?.days?.some(day=>day.date===tomorrow&&
      [day.min,day.max,day.rain].every(Number.isFinite)&&day.min<=day.max&&day.rain>=0)===true;
    for (const profile of ['general','business','family','outdoor','accessibility']) {
      const request={...dates,city:'London',country:'GB',lang:'en',ai:true,profile};
      let result=await check('report','/api/v135/report',request);
      const initial=output.checks.report;
      if(result.status===202||['transport','timeout'].includes(initial.reason)){
        await new Promise(resolve=>setTimeout(resolve,2000));
        result=await check('report','/api/v135/report',request);
        output.checks.report.retryOf=initial.reason??'report_pending';
      }
      const {data:report,status}=result;
      const hasText=typeof report?.text==='string'&&report.text.trim().length>0;
      const cached=report?.cached===true;
      const created=Date.parse(report?.created);
      Object.assign(output.checks.report,{
        generated:status===200&&hasText&&report.cached===false&&Number.isFinite(created)&&
          Date.now()-created<120000&&created<=Date.now()+10000,
        cached,
        ...(report?.aiStatus==='unavailable'&&{reason:'ai_unavailable'})
      });
      if (!cached) break;
    }
  }
  try {
    const marker=/static\.cloudflareinsights\.com|\/cdn-cgi\/rum|googletagmanager\.com|google-analytics\.com/i;
    const app=await fetch('/app',{credentials:'same-origin',cache:'no-store',redirect:'manual',
      signal:AbortSignal.timeout(15000)});
    const body=await app.text();
    const resourceTiming=globalThis.performance?.getEntriesByType?.('resource');
    output.checks.analytics={status:app.status,beaconMarker:app.ok?marker.test(body):null,
      runtimeBeacon:Array.isArray(resourceTiming)?resourceTiming.some(({name})=>{
        try{const address=new URL(name);return marker.test(address.hostname+address.pathname);}
        catch{return false;}
      }):null};
  } catch {
    output.checks.analytics={reason:'transport'};
  }
  return output;
}
const run=document.getElementById('run-travel-acceptance');
if(run){
  run.addEventListener('click',async()=>{
    run.disabled=true;
    const output=document.getElementById('travel-acceptance-result');
    output.textContent='Prüfung läuft …';
    try{output.textContent=JSON.stringify(await verifyTravelReport(),null,2);}
    catch{output.textContent='Prüfung konnte nicht ausgeführt werden.';}
    finally{run.disabled=false;}
  });
} else {
  void verifyTravelReport().then(result=>console.info(JSON.stringify(result)));
}
