import {createOccupancyService} from '../occupancy/data.mjs';
import {privacyResponse} from '../legal/privacy.mjs';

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
  return copy;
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
