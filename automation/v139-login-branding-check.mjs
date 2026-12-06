const origin='https://security.alpine-eye.com';
for(const path of ['/','/app']){
  const response=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
  const target=new URL(response.headers.get('Location')??origin);
  await response.body?.cancel();
  if(response.status<300||response.status>=400||target.protocol!=='https:'||
     !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(target.hostname)||target.port||target.username||target.password){
    throw Error('Expected an anonymous Access challenge on '+path+'.');
  }
  console.log('::notice title=Current anonymous route::'+path+' returns HTTP '+response.status+' and a Cloudflare Access challenge.');
  if(path!=='/app')continue;
  try{
    const login=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    if(!login.ok||!(login.headers.get('Content-Type')??'').includes('text/html')){
      await login.body?.cancel();
      console.log('::warning title=Access branding::The login response is not directly readable.');
      continue;
    }
    const html=await login.text();
    const legacy=/ALPINE\s+EYE(?:\s+SECURITY)?\s+V135/i.test(html);
    const current=/ALPINE\s+EYE(?:\s+SECURITY)?\s+V139/i.test(html);
    console.log('::notice title=Access login branding::'+(legacy?'V135 application branding detected.':current?'V139 application branding detected.':'Application label not found in returned HTML.'));
  }catch{
    console.log('::warning title=Access branding::The login response is not directly readable.');
  }
}
