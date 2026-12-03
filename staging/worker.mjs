const API = '/api/v135/';
const CAMERAS = '/v135-stage/liveview/';
const CAMERAS_ORIGIN = 'https://liveview.smart-security.workers.dev';

const blocked = status => Response.json({
  error: status === 503 ? 'staging_unavailable' : 'staging_access'
},{status,headers:{'Cache-Control':'private, no-store'}});

function privateResponse(response) {
  const copy = new Response(response.body, response);
  copy.headers.set('Cache-Control','private, no-store');
  return copy;
}

async function authorize(request, env, url) {
  const assertion = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!assertion) return 401;
  const reply = await env.INTELLIGENCE.fetch(new Request(new URL(API+'staging/access',url),{
    headers:{'Cf-Access-Jwt-Assertion':assertion}
  }));
  if (reply.status === 204) return 204;
  return [401,403].includes(reply.status) ? reply.status : 503;
}

export function stagingWorker(fetcher=(...args)=>fetch(...args)) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      try {
        if (url.pathname.startsWith(API)) {
          if (!request.headers.has('Cf-Access-Jwt-Assertion')) return blocked(401);
          return privateResponse(await env.INTELLIGENCE.fetch(request));
        }
        const access = await authorize(request,env,url);
        if (access !== 204) return blocked(access);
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
      } catch { return blocked(503); }
    }
  };
}

export default stagingWorker();
