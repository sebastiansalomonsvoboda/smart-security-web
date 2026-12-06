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
      output.checks[name]={reason:error.name==='TimeoutError'?'timeout':'transport'};
      return {};
    }
  }
  await check('access','/api/v135/staging/access');
  const {data:plan}=await check('entitlements','/api/v135/entitlements');
  if(['basic','premium'].includes(plan?.tier))output.checks.entitlements.tier=plan.tier;
  if(staging&&plan?.tier==='premium'){
    const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
    const dates={start:tomorrow,end:tomorrow};
    const {data:health}=await check('backend','/api/v135/staging/health');
    output.checks.backend.aiConfigured=health?.ai===true;
    const {data:weather}=await check('weather','/api/v135/weather',{...dates,lat:51.507,lon:-0.128});
    output.checks.weather.numeric=weather?.days?.some(day=>day.date===tomorrow&&
      [day.min,day.max,day.rain].every(Number.isFinite)&&day.min<=day.max&&day.rain>=0)===true;
    const {data:report}=await check('report','/api/v135/report',{
      ...dates,city:'London',country:'GB',lang:'en',ai:true,profile:'general'
    });
    output.checks.report.generated=typeof report?.text==='string'&&report.text.trim().length>0;
    output.checks.report.cached=report?.cached===true;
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
