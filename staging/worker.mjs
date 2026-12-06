import {createOccupancyService} from '../occupancy/data.mjs';
import {privacyResponse} from '../legal/privacy.mjs';
import {REPORT_STORAGE_META,REPORT_STORAGE_PATH,accountReportStorage,reportStorageMaterial} from './report-storage.mjs';
import {VISITOR_FEED_CHECK_PATH,VISITOR_FEED_PATHS,visitorFeed,visitorFeedCheck} from './visitor-feeds.mjs';

const API = '/api/v135/';
const BETA = '/api/v135-beta/';
const DOMAIN_ORIGINS = new Set(['https://security.alpine-eye.com','https://v138-test.alpine-eye.com']);
const CAMERAS = '/v135-stage/liveview/';
const CAMERAS_ORIGIN = 'https://liveview.smart-security.workers.dev';

const blocked = status => Response.json({
  error: status === 503 ? 'staging_unavailable' : 'staging_access'
},{status,headers:{'Cache-Control':'private, no-store'}});

function privateResponse(response) {
  const copy = new Response(response.body, response);
  copy.headers.set('Cache-Control','private, no-store');
  copy.headers.set('Cloudflare-CDN-Cache-Control','no-store');
  return copy;
}

// Explicit, opt-in public read-only routes. Never use a generic asset fallback
// for an anonymous request. Private APIs continue to require a valid Access JWT.
const PUBLIC_HOST='https://security.alpine-eye.com';
const TRAVEL_TEST_HOST='https://v138-test.alpine-eye.com';
export const PUBLIC_ASSETS=new Set([
  '/', '/index.html','/v135.css','/v135.js','/v135-config.json','/v135.webmanifest',
  '/sw.js','/ai-config.json','/advisories.json','/multi-advisories.json','/news.json',
  '/occupancy/data.mjs','/occupancy/ui.mjs',
  '/icons/ALPINE_EYE_AppIcon_1024.png','/icons/ALPINE_EYE_AppIcon_16.png',
  '/icons/ALPINE_EYE_AppIcon_192.png','/icons/ALPINE_EYE_AppIcon_32.png',
  '/icons/ALPINE_EYE_AppIcon_512.png','/icons/ALPINE_EYE_AppleTouchIcon_180.png',
  '/icons/ALPINE_EYE_Favicon.ico','/icons/ALPINE_EYE_Favicon.svg',
  '/icons/ALPINE_EYE_Maskable_192.png','/icons/ALPINE_EYE_Maskable_512.png',
  '/icons/ALPINE_EYE_Master.svg','/icons/smart-security-192.png','/icons/smart-security-512.png'
]);
export const PUBLIC_PATHS=Object.freeze([...PUBLIC_ASSETS,'/api/occupancy']);
const guestHeaders={
  'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' data: blob:; worker-src 'none'; frame-ancestors 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'",
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'geolocation=(), camera=(), microphone=()',
  'X-Content-Type-Options':'nosniff'
};

async function publicAsset(request, env, url){
  const html=url.pathname==='/'||url.pathname==='/index.html';
  const target=html?new URL('/visitor',url):url;
  const response=privateResponse(await env.ASSETS.fetch(new Request(target,{method:request.method})));
  if(html){
    for(const [name,value] of Object.entries(guestHeaders)) response.headers.set(name,value);
    response.headers.delete('Set-Cookie');
  }
  return html?await reportArchiveHtml(response,env,request.method):response;
}

async function reportArchiveHtml(response,env,method){
  if(env.ALPINE_ACCOUNT_REPORT_STORAGE!=='true'||response.status!==200||method!=='GET') return response;
  const {publicArchive}=await reportStorageMaterial(env.ALPINE_REPORT_STORAGE_KEYS);
  return new HTMLRewriter().on('meta[name="'+REPORT_STORAGE_META+'"]',{
    element(element){element.setAttribute('content',JSON.stringify(publicArchive));}
  }).transform(response);
}

const ACCESS_HEADER = 'Cf-Access-Jwt-Assertion';
const INTERNAL_HEADER = 'X-V135-Access-Assertion';

function accessAssertion(request) {
  const assertion = request.headers.get(ACCESS_HEADER);
  if (assertion !== null) return assertion;
  const sessions = (request.headers.get('Cookie') ?? '').split(';')
    .map(part => part.trim()).filter(part => part.startsWith('CF_Authorization='));
  return sessions.length === 1 ? sessions[0].slice('CF_Authorization='.length) : null;
}

async function authorize(env, url, assertion) {
  const reply = await env.INTELLIGENCE.fetch(new Request(new URL(API+'staging/access',url),{
    headers:{[ACCESS_HEADER]:assertion,[INTERNAL_HEADER]:assertion}
  }));
  if (reply.status === 204) return 204;
  console.warn('v135_web_access', [401,403].includes(reply.status) ? 'backend_denied' : 'unexpected_binding_status');
  return [401,403].includes(reply.status) ? reply.status : 503;
}

export function stagingWorker(fetcher=(...args)=>fetch(...args)) {
  const occupancyResponse = createOccupancyService(fetcher);
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      try {
        const privacy=privacyResponse(request,env);
        if(privacy) return privacy;
        if(env.ALPINE_PUBLIC_BROWSE==='true' && url.origin===PUBLIC_HOST &&
            ['GET','HEAD'].includes(request.method) && PUBLIC_ASSETS.has(url.pathname)){
          // Do not forward visitor credentials to the static asset binding.
          if(url.pathname==='/news.json'&&request.method==='GET'){
            const feedUrl=new URL('/api/news-rss?source=published',url);
            const source=await visitorFeed(new Request(feedUrl),feedUrl,(target,options)=>fetcher(target,{
              ...options,cf:{cacheTtlByStatus:{'200-299':60,'400-599':0}}
            }));
            if(source.ok){
              const payload=await source.json().catch(()=>null);
              const age=Date.now()-Date.parse(payload?.fetched_at);
              if(payload?.version===1&&payload.countries&&typeof payload.countries==='object'&&
                 !Array.isArray(payload.countries)&&age>=-3600000&&age<=7*86400000){
                return Response.json(payload,{headers:{'Cache-Control':'private, no-store','X-Alpine-News-Snapshot':'verified'}});
              }
            }
            const fallback=await publicAsset(request,env,url);
            fallback.headers.set('X-Alpine-News-Snapshot','saved');
            return fallback;
          }
          return publicAsset(request,env,url);
        }
        if(env.ALPINE_PUBLIC_BROWSE==='true' && url.origin===PUBLIC_HOST &&
            request.method==='GET' && url.pathname==='/api/occupancy'){
          if(env.V138_OCCUPANCY_FEEDS_ENABLED!=='true'){
            return Response.json({version:2,enabled:false,entries:{}},{headers:{'Cache-Control':'private, no-store'}});
          }
          const ip=request.headers.get('CF-Connecting-IP');
          if(!ip||!env.VISITOR_OCCUPANCY_LIMIT) return blocked(503);
          const permitted=await env.VISITOR_OCCUPANCY_LIMIT.limit({key:ip});
          if(permitted?.success!==true){
            return Response.json({error:'rate_limit'},{status:429,headers:{'Cache-Control':'private, no-store','Retry-After':'60'}});
          }
          // This service is public only for the reviewed municipal aggregate feed.
          // Never pass private occupancy bindings into this route.
          return occupancyResponse(undefined);
        }
        const assertion = accessAssertion(request);
        if (!assertion || assertion.length > 12000) {
          console.warn('v135_web_access','missing_or_oversized_assertion');
          return blocked(401);
        }
        if (url.pathname.startsWith(API)) {
          const forwarded = new Request(request);
          forwarded.headers.set(ACCESS_HEADER,assertion);
          forwarded.headers.set(INTERNAL_HEADER,assertion);
          forwarded.headers.delete('Cookie');
          return privateResponse(await env.INTELLIGENCE.fetch(forwarded));
        }
        const access = await authorize(env,url,assertion);
        if (access !== 204) return blocked(access);
        const travelTest=url.origin===TRAVEL_TEST_HOST&&env.ALPINE_TRAVEL_TEST==='true';
        if(['/travel-acceptance.html','/travel-acceptance.js'].includes(url.pathname)){
          if(!travelTest||!['GET','HEAD'].includes(request.method))return blocked(404);
          const asset=privateResponse(await env.ASSETS.fetch(request));
          asset.headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'");
          asset.headers.set('Referrer-Policy','no-referrer');
          return asset;
        }
        if(url.pathname===VISITOR_FEED_CHECK_PATH&&url.origin===PUBLIC_HOST&&env.ALPINE_PUBLIC_BROWSE==='true'){
          return visitorFeedCheck(request,url,fetcher);
        }
        if(VISITOR_FEED_PATHS.has(url.pathname)&&(travelTest||url.origin===PUBLIC_HOST&&env.ALPINE_PUBLIC_BROWSE==='true')){
          return visitorFeed(request,url,fetcher);
        }
        if(url.pathname===REPORT_STORAGE_PATH){
          if((url.origin!==PUBLIC_HOST&&!travelTest)||env.ALPINE_ACCOUNT_REPORT_STORAGE!=='true') return blocked(404);
          if(request.method!=='GET'||request.headers.get('Sec-Fetch-Site')==='cross-site'||
             (request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)) return blocked(403);
          return Response.json(await accountReportStorage(assertion,env.ALPINE_REPORT_STORAGE_KEYS),{
            headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}
          });
        }
        if ((url.origin===PUBLIC_HOST||travelTest) && (url.pathname==='/app'||travelTest&&url.pathname==='/') &&
            ['GET','HEAD'].includes(request.method)){
          const app=privateResponse(await env.ASSETS.fetch(new Request(new URL('/',url),{method:request.method})));
          return await reportArchiveHtml(app,env,request.method);
        }
        if (url.pathname === '/api/occupancy') {
          if (request.method !== 'GET') return new Response(null,{status:405,headers:{Allow:'GET'}});
          if (env.V138_OCCUPANCY_FEEDS_ENABLED!=='true') {
            return Response.json({version:2,enabled:false,entries:{}},{headers:{'Cache-Control':'private, no-store'}});
          }
          return occupancyResponse(env.OCCUPANCY);
        }
        if (url.pathname.startsWith(BETA)) {
          const path = url.pathname.slice(BETA.length);
          if (!DOMAIN_ORIGINS.has(url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site' ||
              (request.headers.has('Origin') && request.headers.get('Origin') !== url.origin) ||
              (request.method === 'POST' && request.headers.get('Origin') !== url.origin)) return blocked(403);
          if (!((path === 'health' && request.method === 'GET') || (path === 'ask' && request.method === 'POST'))) {
            return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
          }
          if (env.V138_AI_ENABLED!=='true' || !env.LEGACY_AI || !env.LEGACY_AI_BETA_CODE) return Response.json({error:'not_ready'},{status:503,headers:{'Cache-Control':'private, no-store'}});
          const headers = new Headers({Origin:url.origin,'X-AE-Binding-Code':env.LEGACY_AI_BETA_CODE});
          for (const name of ['Content-Type','CF-Connecting-IP']) {
            if (request.headers.has(name)) headers.set(name,request.headers.get(name));
          }
          const reply = await env.LEGACY_AI.fetch(new Request(new URL('/'+path,url.origin),{
            method:request.method,headers,body:request.body,duplex:'half',redirect:'manual'
          }));
          return privateResponse(reply);
        }
        if (url.pathname.startsWith(CAMERAS)) {
          const route = url.pathname.slice(CAMERAS.length);
          if (request.method !== 'GET' || !['cameras','providers'].includes(route)) {
            return Response.json({error:'not_found'},{status:404,headers:{'Cache-Control':'private, no-store'}});
          }
          const upstream = new URL('/'+route,CAMERAS_ORIGIN);
          upstream.search = url.search;
          try {
            const reply = await fetcher(upstream,{redirect:'manual',signal:AbortSignal.timeout(18000)});
            if (reply.status>=300 && reply.status<400) throw Error('unexpected redirect');
            return new Response(reply.body,{status:reply.status,headers:{
              'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'
            }});
          } catch { return Response.json({error:'camera_service'},{status:502,headers:{'Cache-Control':'private, no-store'}}); }
        }
        return privateResponse(await env.ASSETS.fetch(request));
      } catch {
        console.warn('v135_web_access','binding_or_asset_failure');
        return blocked(503);
      }
    }
  };
}

export default stagingWorker();
