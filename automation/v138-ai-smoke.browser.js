(async()=>{
  if(location.origin!=='https://v138-test.alpine-eye.com') throw Error('Open the protected V138 test host first.');
  const read=async route=>{
    const response=await fetch(route,{redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw Error('V138 setup check failed (HTTP '+response.status+').');
    return response.json();
  };
  const check=(value,message)=>{if(!value)throw Error(message);};
  check(document.querySelector('meta[name="alpine-eye-version"]')?.content==='V138' || /ALPINE EYE SECURITY V138/.test(document.title),'V138 release not detected.');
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
  console.info('V138: signed-in test route, D1, and one real AI response verified.');
})();
