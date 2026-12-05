(async()=>{
  if(location.origin!=='https://v138-test.alpine-eye.com') throw Error('Open the protected V139 test host first.');
  const read=async route=>{
    const response=await fetch(route,{redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw Error('V139 setup check failed (HTTP '+response.status+').');
    return response.json();
  };
  const check=(value,message)=>{if(!value)throw Error(message);};
  check(document.querySelector('meta[name="alpine-eye-version"]')?.content==='V139','V139 release not detected.');
  const status=await read('/api/v135-beta/health');
  check(status.ready===true,'AI provider is not configured or enabled.');
  check((await read('/api/v135/staging/health')).ready===true,'Staging D1 is not ready.');
  const response=await fetch('/api/v135-beta/ask',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(65000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({mode:'safety',question:'Give one general travel safety precaution.',lang:'en',consent:true,live:false})
  });
  check(response.ok,'Real AI request failed (HTTP '+response.status+').');
  const reply=await response.json();
  check(reply.live===false && reply.parts?.some(p=>typeof p.text==='string' && p.text.trim()),
    'Provider response did not match the AI contract.');
  const occupancy=await read('/api/occupancy');
  const readings=Object.entries(occupancy.entries??{}).filter(([id,item])=>
    id.startsWith('ch-zurich-') && item?.state==='ok' && Number.isSafeInteger(item.reading?.visitors) &&
    item.reading?.method==='sensor_count' && Number.isFinite(Date.parse(item.reading?.updatedAt)));
  check(readings.length>0,'No genuine observations received through the test Worker.');
  console.info('V139: one real AI response and '+readings.length+' Zurich observations verified.');
})();
