const API = '/api/v135/';

const CAMERAS = '/v135-stage/liveview/';
const CAMERAS_ORIGIN = 'https://liveview.smart-security.workers.dev';

export function stagingWorker(fetcher=(...args)=>fetch(...args)) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname.startsWith(API)) return env.INTELLIGENCE.fetch(request);
      if (url.pathname.startsWith(CAMERAS)) {
        const route = url.pathname.slice(CAMERAS.length);
        if (request.method!=='GET' || !['cameras','providers'].includes(route)) {
          return Response.json({error:'not_found'},{status:404});
        }
        const check = await env.INTELLIGENCE.fetch(new Request(new URL(API+'staging/health',url),{
          headers:request.headers
        }));
        if (!check.ok) return Response.json({error:'staging_access'},{status:check.status});
        const upstream = new URL('/'+route,CAMERAS_ORIGIN);
        upstream.search = url.search;
        try {
          const reply = await fetcher(upstream,{redirect:'manual',signal:AbortSignal.timeout(18000)});
          if (reply.status>=300 && reply.status<400) return Response.json({error:'camera_service'},{status:502});
          return new Response(reply.body,{status:reply.status,headers:{
            'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'
          }});
        } catch { return Response.json({error:'camera_service'},{status:502}); }
      }
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const check = await env.INTELLIGENCE.fetch(new Request(new URL(API+'staging/health',url),{
          headers: request.headers
        }));
        if (!check.ok) {
          return new Response('SMART SECURITY V135 staging requires a signed-in test account and a migrated database.',{
            status:check.status,headers:{ 'content-type':'text/plain; charset=utf-8','cache-control':'no-store' }
          });
        }
      }
      return env.ASSETS.fetch(request);
    }
  };
}

export default stagingWorker();
