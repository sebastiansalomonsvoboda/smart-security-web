const jsonError=(error,status,diagnostic={})=>Response.json({error,...diagnostic},{status,headers:{'Cache-Control':'private, no-store'}});
export const VISITOR_FEED_PATHS=new Set(['/api/v139/places','/api/news-rss']);
export const VISITOR_FEED_CHECK_PATH='/app/live-feed-check';
const MET_OFFICE_WARNING_PATH='/public/data/PWSCache/WarningsRSS/Region/se';
const MET_OFFICE_HOSTS=new Set(['weather.metoffice.gov.uk','www.metoffice.gov.uk']);

function validFeedRequest(request,url){
  if(request.method!=='GET') return jsonError('method_not_allowed',405);
  if(request.headers.get('Sec-Fetch-Site')==='cross-site'||
     (request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)) return jsonError('origin',403);
  return null;
}

function feedTarget(url){
  const params=url.searchParams;
  if(url.pathname==='/api/v139/places'){
    const provider=params.get('provider'),query=params.get('q')?.trim(),lang=params.get('lang');
    if(!query||query.length>120||!['de','en'].includes(lang)) return null;
    if(provider==='open-meteo') return {
      target:new URL('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:query,count:'30',language:lang})),
      contentType:'application/json', validType:/^application\/json\b/i
    };
    if(provider==='photon') return {
      target:new URL('https://photon.komoot.io/api/?'+new URLSearchParams({q:query,limit:'15',lang})),
      contentType:'application/json', validType:/^application\/(?:geo\+)?json\b/i
    };
    return null;
  }
  if(params.size===1&&params.get('source')==='met-office-london') return {
    target:new URL(MET_OFFICE_WARNING_PATH,'https://weather.metoffice.gov.uk'),
    contentType:'application/rss+xml',validType:/^(?:application\/(?:rss\+|atom\+)?xml|text\/xml)\b/i,
    maxBytes:256*1024,metOffice:true
  };
  if(params.get('source')==='nws'){
    const coordinate=/^-?\d{1,3}(?:\.\d{1,3})?$/;
    const lat=params.get('lat'),lon=params.get('lon');
    if(params.size!==3||!coordinate.test(lat??'')||!coordinate.test(lon??'')||Math.abs(Number(lat))>90||Math.abs(Number(lon))>180) return null;
    return {
      target:new URL('https://api.weather.gov/alerts/active?'+new URLSearchParams({point:lat+','+lon})),
      contentType:'application/geo+json',validType:/^application\/(?:geo\+)?json\b/i,
      userAgent:'Alpine Eye Security (https://security.alpine-eye.com)',maxBytes:512*1024
    };
  }
  if(params.size===1&&params.get('source')==='published') return {
    target:new URL('https://raw.githubusercontent.com/sebastiansalomonsvoboda/smart-security-web/main/news.json'),
    contentType:'application/json',validType:/^(?:application\/json|text\/plain)\b/i,maxBytes:2*1024*1024
  };
  const q=params.get('q')?.trim(),hl=params.get('hl'),gl=params.get('gl'),ceid=params.get('ceid');
  if(!q||q.length>650||!['de-CH','de-DE','en-US','sk-SK','fr-FR','it-IT','pt-PT'].includes(hl)||
     hl.split('-')[1]!==gl||ceid!==gl+':'+hl.split('-')[0]) return null;
  const rss=new URL('https://news.google.com/rss/search?'+new URLSearchParams({q,hl,gl,ceid}));
  if(params.get('source')==='rss2json') return {
    target:new URL('https://api.rss2json.com/v1/api.json?'+new URLSearchParams({rss_url:rss.href})),
    contentType:'application/json',validType:/^application\/json\b/i
  };
  if(params.has('source')) return null;
  return {
    target:rss,
    contentType:'application/rss+xml', validType:/^(?:application\/(?:rss\+)?xml|text\/xml)\b/i,
    userAgent:'SMART-SECURITY-News/1.2'
  };
}

export async function visitorFeed(request,url,fetcher){
  const denied=validFeedRequest(request,url);
  if(denied) return denied;
  const feed=feedTarget(url);
  if(!feed) return jsonError('invalid_query',400);
  let upstreamStatus=null;
  try{
    // Only the validated source query is sent upstream. Browser credentials
    // and other request headers stay on Alpine Eye.
    const options={
      headers:{Accept:feed.contentType,...(feed.userAgent?{'User-Agent':feed.userAgent}:{})},
      redirect:'manual',signal:AbortSignal.timeout(7500)
    };
    let response=await fetcher(feed.target,options);
    if(feed.metOffice&&[301,302,307,308].includes(response.status)){
      const location=response.headers.get('Location');
      const target=location ? new URL(location,feed.target) : null;
      if(target?.protocol==='https:'&&MET_OFFICE_HOSTS.has(target.hostname)&&!target.port&&
         !target.username&&!target.password&&!target.search&&!target.hash&&
         [MET_OFFICE_WARNING_PATH,MET_OFFICE_WARNING_PATH+'/'].includes(target.pathname)&&target.href!==feed.target.href){
        await response.body?.cancel();
        response=await fetcher(target,options);
      }
    }
    upstreamStatus=response.status;
    if(!response.ok||!feed.validType.test(response.headers.get('Content-Type')??'')||!response.body){
      await response.body?.cancel();
      return jsonError('source_unavailable',502,{upstreamStatus,reason:response.ok?'content_type':'upstream_http'});
    }
    const reader=response.body.getReader();
    const chunks=[];
    let length=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done) break;
      length+=value.byteLength;
      if(length>(feed.maxBytes??1024*1024)){
        await reader.cancel();
        return jsonError('source_unavailable',502,{upstreamStatus,reason:'response_size'});
      }
      chunks.push(value);
    }
    const body=new Blob(chunks);
    if(feed.metOffice&&!/^\s*(?:<\?xml[^<>]*\?>\s*)?<rss[\s>]/i.test(await body.text())){
      return jsonError('source_unavailable',502,{upstreamStatus,reason:'invalid_rss'});
    }
    return new Response(body,{headers:{
      'Content-Type':feed.contentType+'; charset=utf-8',
      'Cache-Control':'private, no-store',
      'X-Content-Type-Options':'nosniff',
      'Cross-Origin-Resource-Policy':'same-origin',
      'X-Alpine-Upstream-Status':String(upstreamStatus)
    }});
  }catch(error){
    const reason=error?.name==='TimeoutError'||error?.name==='AbortError'?'timeout':'transport';
    return jsonError('source_unavailable',502,{upstreamStatus,reason});
  }
}

// The router calls this only after a successful production backend Access
// check. The fixed requests contain no user's search or report data.
export async function visitorFeedCheck(request,url,fetcher){
  const denied=validFeedRequest(request,url);
  if(denied) return denied;
  const rss='/api/news-rss?q=Winterthur%20when%3A7d&hl=de-CH&gl=CH&ceid=CH%3Ade';
  const sources=[
    ['open-meteo','/api/v139/places?provider=open-meteo&q=London&lang=en'],
    ['photon','/api/v139/places?provider=photon&q=London&lang=en'],
    ['rss',rss],
    ['rss2json',rss+'&source=rss2json'],
    ['published','/api/news-rss?source=published']
  ];
  const results=await Promise.all(sources.map(async([source,path])=>{
    const target=new URL(path,url.origin);
    const response=await visitorFeed(new Request(target),target,fetcher);
    if(!response.ok){
      const {upstreamStatus,reason}=await response.json();
      return {source,status:response.status,upstreamStatus,reason};
    }
    const upstreamStatus=Number(response.headers.get('X-Alpine-Upstream-Status'));
    try{
      if(source==='rss') return {source,status:response.status,upstreamStatus,
        valid:/<rss[\s>]/i.test(await response.text())};
      const data=await response.json();
      const london=value=>typeof value==='string'&&/london/i.test(value);
      const valid=source==='open-meteo'?data.results?.some(place=>london(place.name)&&place.country_code==='GB'):
        source==='photon'?data.features?.some(place=>london(place.properties?.name)&&place.properties?.countrycode==='GB'):
        source==='rss2json'?data.status==='ok'&&Array.isArray(data.items):
        data.version===1&&Number.isFinite(Date.parse(data.fetched_at))&&!!data.countries?.CH;
      return {source,status:response.status,upstreamStatus,valid:valid===true};
    }catch{
      return {source,status:response.status,upstreamStatus,valid:false};
    }
  }));
  return Response.json({access:'verified_by_backend',results},{headers:{
    'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'
  }});
}
