const jsonError=(error,status)=>Response.json({error},{status,headers:{'Cache-Control':'private, no-store'}});
export const VISITOR_FEED_PATHS=new Set(['/api/v139/places','/api/news-rss']);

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
  if(params.size===1&&params.get('source')==='published') return {
    target:new URL('https://raw.githubusercontent.com/sebastiansalomonsvoboda/smart-security-web/main/news.json'),
    contentType:'application/json',validType:/^(?:application\/json|text\/plain)\b/i,maxBytes:2*1024*1024
  };
  const q=params.get('q')?.trim(),hl=params.get('hl'),gl=params.get('gl'),ceid=params.get('ceid');
  if(!q||q.length>650||!['de-CH','de-DE','en-US','sk-SK'].includes(hl)||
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
  if(request.method!=='GET') return jsonError('method_not_allowed',405);
  if(request.headers.get('Sec-Fetch-Site')==='cross-site'||
     (request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)) return jsonError('origin',403);
  const feed=feedTarget(url);
  if(!feed) return jsonError('invalid_query',400);
  try{
    // Only the validated source query is sent upstream. Browser credentials
    // and other request headers stay on Alpine Eye.
    const response=await fetcher(feed.target,{
      headers:{Accept:feed.contentType,...(feed.userAgent?{'User-Agent':feed.userAgent}:{})},
      redirect:'error',signal:AbortSignal.timeout(7500)
    });
    if(!response.ok||!feed.validType.test(response.headers.get('Content-Type')??'')||!response.body){
      await response.body?.cancel();
      return jsonError('source_unavailable',502);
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
        return jsonError('source_unavailable',502);
      }
      chunks.push(value);
    }
    return new Response(new Blob(chunks),{headers:{
      'Content-Type':feed.contentType+'; charset=utf-8',
      'Cache-Control':'private, no-store',
      'X-Content-Type-Options':'nosniff',
      'Cross-Origin-Resource-Policy':'same-origin'
    }});
  }catch{
    return jsonError('source_unavailable',502);
  }
}
