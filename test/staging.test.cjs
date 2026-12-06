const assert = require('node:assert/strict');
const { test } = require('node:test');

test('preserves the request origin and Access assertion on the private service binding', async t => {
  const { default:worker } = await import('../staging/worker.mjs');
  for (const origin of ['https://smart-security-v135-web-staging.smart-security.workers.dev','https://security.alpine-eye.com']) {
    await t.test(new URL(origin).hostname,async () => {
      const env={
        INTELLIGENCE:{async fetch(request) {
          assert.equal(new URL(request.url).origin,origin);
          assert.equal(request.headers.get('X-V135-Access-Assertion'),'fixture-only');
          assert.equal(request.headers.get('Cookie'),null);
          if (!request.headers.has('Cf-Access-Jwt-Assertion')) return Response.json({error:'unauthenticated'},{status:401});
          if (new URL(request.url).pathname.endsWith('/staging/access')) return new Response(null,{status:204});
          if (new URL(request.url).pathname.endsWith('/report')) {
            assert.equal(request.method,'POST');
            assert.equal(request.headers.get('Origin'),origin);
            assert.deepEqual(await request.json(),{city:'Winterthur'});
          }
          return Response.json({ready:true});
        }},
        ASSETS:{async fetch() { return new Response('static site'); }}
      };
      const initial = await worker.fetch(new Request(origin),env);
      assert.equal(initial.status,401);
      const headers={'Cf-Access-Jwt-Assertion':'fixture-only'};
      assert.equal(await (await worker.fetch(new Request(origin,{headers}),env)).text(),'static site');
      assert.equal((await worker.fetch(new Request(origin,{headers:{'X-V135-Access-Assertion':'injected'}}),env)).status,401);
      const browserHeaders={Cookie:'unrelated=private; CF_Authorization=fixture-only','X-V135-Access-Assertion':'injected'};
      assert.equal((await worker.fetch(new Request(origin,{headers:browserHeaders}),env)).status,200);
      assert.equal((await worker.fetch(new Request(origin,{headers:{Cookie:'CF_Authorization=a; CF_Authorization=b'}}),env)).status,401);
      const response=await worker.fetch(new Request(origin+'/api/v135/report',{
        method:'POST',headers:{...browserHeaders,Origin:origin,'content-type':'application/json'},
        body:JSON.stringify({city:'Winterthur'})
      }),env);
      assert.deepEqual(await response.json(),{ready:true});
    });
  }
});

test('staging camera access only forwards authenticated reads to the existing LIVE VIEW API',async()=>{
  const {stagingWorker}=await import('../staging/worker.mjs');
  const root='https://test.workers.dev/v135-stage/liveview/';
  let reads=0;
  const worker=stagingWorker(async (url,options)=>{
    assert.equal(url.href,'https://liveview.smart-security.workers.dev/cameras?lat=47.5');
    assert.equal(options.redirect,'manual');
    assert.equal(options.headers,undefined);
    reads++;
    return Response.json({webcams:[]});
  });
  const env={INTELLIGENCE:{async fetch(req){
    return new Response(null,{status:req.headers.has('Cf-Access-Jwt-Assertion')?204:401});
  }}};
  const headers={'Cf-Access-Jwt-Assertion':'fixture-only'};
  assert.equal((await worker.fetch(new Request(root+'cameras?lat=47.5'),env)).status,401);
  assert.equal((await worker.fetch(new Request(root+'cameras',{method:'POST',headers}),env)).status,404);
  assert.equal((await worker.fetch(new Request(root+'private',{headers}),env)).status,404);
  const result=await worker.fetch(new Request(root+'cameras?lat=47.5',{headers}),env);
  assert.deepEqual(await result.json(),{webcams:[]});
  assert.equal(reads,1);
});

test('all staging assets fail closed for missing or rejected assertions and service failures',async()=>{
  const {default:worker}=await import('../staging/worker.mjs');
  const origin='https://staging.example.test';
  const assets={async fetch(){assert.fail('unauthorized request reached assets');}};
  for(const path of ['/','/index.html','/v135.js','/sw.js','/v135-config.json','/news.json','/icons/smart-security-192.png']) {
    const request = new Request(origin+path);
    assert.equal((await worker.fetch(request,{ASSETS:assets})).status,401);
    for(const [upstream,expected] of [[401,401],[403,403],[200,503],[502,503]]) {
      const result=await worker.fetch(new Request(request,{headers:{'Cf-Access-Jwt-Assertion':'fixture-only'}}),{
        ASSETS:assets, INTELLIGENCE:{fetch:async()=>new Response('no',{status:upstream})}
      });
      assert.equal(result.status,expected);
      assert.equal(result.headers.get('cache-control'),'private, no-store');
    }
  }
  const unavailable=await worker.fetch(new Request(origin+'/sw.js',{headers:{'Cf-Access-Jwt-Assertion':'fixture-only'}}),{
    ASSETS:assets,INTELLIGENCE:{fetch:async()=>{throw new Error('fixture outage');}}
  });
  assert.equal(unavailable.status,503);
});

test('custom domain beta stays private and only forwards approved same-origin requests',async()=>{
  const {default:worker}=await import('../staging/worker.mjs');
  const origin='https://security.alpine-eye.com';
  const url=origin+'/api/v135-beta/';
  const session={'Cf-Access-Jwt-Assertion':'fixture-only',Cookie:'session=private'};
  let calls=0;
  const env={
    INTELLIGENCE:{fetch:async()=>new Response(null,{status:204})},
    V138_AI_ENABLED:'true',LEGACY_AI_BETA_CODE:'server-only-test-code',
    LEGACY_AI:{async fetch(request){
      calls++;
      assert.equal(request.url,origin+'/ask');
      assert.equal(request.headers.get('Origin'),origin);
      assert.equal(request.headers.get('CF-Connecting-IP'),'192.0.2.1');
      assert.equal(request.headers.get('Cookie'),null);
      assert.equal(request.headers.get('X-AE-Binding-Code'),'server-only-test-code');
      assert.equal(request.headers.get('Cf-Access-Jwt-Assertion'),null);
      assert.deepEqual(await request.json(),{consent:true});
      return Response.json({parts:[]});
    }}
  };
  assert.equal((await worker.fetch(new Request(url+'health'),env)).status,401);
  assert.equal((await worker.fetch(new Request(url+'health',{headers:session}),{...env,LEGACY_AI:null})).status,503);
  assert.equal((await worker.fetch(new Request(url+'health',{headers:{...session,Origin:'https://example.test'}}),env)).status,403);
  assert.equal((await worker.fetch(new Request(url+'ask',{method:'POST',headers:session}),env)).status,403);
  assert.equal((await worker.fetch(new Request(url+'unknown',{headers:session}),env)).status,404);
  assert.equal((await worker.fetch(new Request(url+'ask',{
    method:'POST',headers:{...session,Origin:origin,'CF-Connecting-IP':'192.0.2.1','Content-Type':'application/json'},
    body:JSON.stringify({consent:true})
  }),env)).status,200);
  assert.equal(calls,1);
});


test('public visitor mode is opt-in, origin scoped, read-only and does not expose private APIs',async()=>{
  const {stagingWorker}=await import('../staging/worker.mjs');
  const host='https://security.alpine-eye.com';
  let assetCalls=0,privateCalls=0,feedCalls=0;
  const worker=stagingWorker(async(target,options)=>{
    if(target.hostname==='raw.githubusercontent.com'){
      assert.deepEqual(Object.keys(options.headers),['Accept']);
      return Response.json({version:1,fetched_at:new Date().toISOString(),countries:{CH:{}}});
    }
    feedCalls++;
    return new Response('uid,name,currentfill,retrievaltime\ncity,Hallenbad City,12,'+new Date(Date.now()-1000).toISOString()+'\n');
  });
  const env={ALPINE_PUBLIC_BROWSE:'true',V138_OCCUPANCY_FEEDS_ENABLED:'true',VISITOR_OCCUPANCY_LIMIT:{limit:async({key})=>({success:key==='192.0.2.2'})},ASSETS:{fetch:async request=>{
    assetCalls++;assert.equal(request.headers.get('Cookie'),null);return new Response('public asset');
  }},INTELLIGENCE:{fetch:async()=>{privateCalls++;return new Response(null,{status:403});}}};
  for(const path of ['/','/index.html','/news.json','/v135.css','/occupancy/ui.mjs']){
    assert.equal((await worker.fetch(new Request(host+path,{headers:{Cookie:'private=fixture'}}),env)).status,200);
  }
  for(const path of ['/api/v135/report','/api/v135/assistant/health','/api/v135/assistant/ask','/api/v135/staging/health','/api/v135-beta/health','/api/v135-beta/ask','/v135-stage/liveview/providers','/private','/automation/releases/v139.md']){
    assert.equal((await worker.fetch(new Request(host+path),env)).status,401);
  }
  assert.equal((await worker.fetch(new Request(host+'/',{method:'POST'}),env)).status,401);
  assert.equal((await worker.fetch(new Request(host+'/api/occupancy',{method:'POST'}),env)).status,401);
  assert.equal((await worker.fetch(new Request('https://v138-test.alpine-eye.com/'),env)).status,401);
  assert.equal((await worker.fetch(new Request(host),{...env,ALPINE_PUBLIC_BROWSE:'false'})).status,401);
  const protectedPaths=['/app','/visitor','/visitor.html','/datenschutz','/admin','/api/occupancy/','/api/%6fccupancy'];
  for(const path of protectedPaths) assert.equal((await worker.fetch(new Request(host+path),env)).status,401);
  const limited=await worker.fetch(new Request(host+'/api/occupancy',{headers:{'CF-Connecting-IP':'192.0.2.3'}}),env);
  assert.equal(limited.status,429);
  assert.equal((await worker.fetch(new Request(host+'/api/occupancy'),env)).status,503);
  const result=await worker.fetch(new Request(host+'/api/occupancy',{headers:{'CF-Connecting-IP':'192.0.2.2'}}),env);
  assert.equal(result.status,200);
  assert.equal((await result.json()).entries['ch-zurich-city'].reading.visitors,12);
  assert.equal(feedCalls,1);assert.equal(privateCalls,0);assert.equal(assetCalls,4);
});


test('protected app entry and private routes require the existing backend authorization',async()=>{
  const {stagingWorker}=await import('../staging/worker.mjs');
  const host='https://security.alpine-eye.com';
  const worker=stagingWorker();
  const hosts=[];
  const env={
    ALPINE_PUBLIC_BROWSE:'true',
    ASSETS:{fetch:async request=>{hosts.push(new URL(request.url).pathname);return new Response('application');}},
    INTELLIGENCE:{fetch:async req=>new Response(null,{status:req.headers.get('Cf-Access-Jwt-Assertion')==='allowed'?204:401})}
  };
  const denied=await worker.fetch(new Request(host+'/app',{headers:{'Cf-Access-Jwt-Assertion':'forged'}}),env);
  assert.equal(denied.status,401);
  assert.deepEqual(hosts,[]);
  const signed=await worker.fetch(new Request(host+'/app',{headers:{'Cf-Access-Jwt-Assertion':'allowed'}}),env);
  assert.equal(signed.status,200);
  const guest=await worker.fetch(new Request(host+'/'),env);
  assert.equal(guest.status,200);
  assert.equal(guest.headers.get('Cloudflare-CDN-Cache-Control'),'no-store');
  assert.match(guest.headers.get('Content-Security-Policy'),/connect-src 'self'/);
  assert.match(guest.headers.get('Permissions-Policy'),/geolocation=\(\)/);
  assert.deepEqual(hosts,['/','/visitor']);
});

test('V139 place and news lookups require verified Access and only contact fixed sources',async()=>{
  const {stagingWorker,PUBLIC_PATHS}=await import('../staging/worker.mjs');
  const host='https://security.alpine-eye.com';
  const places='/api/v139/places?provider=open-meteo&q=London&lang=de';
  const news='/api/news-rss?q=Winterthur&hl=de-CH&gl=CH&ceid=CH%3Ade';
  const warnings='/api/news-rss?source=met-office-london';
  const sources=[];
  let fail=false;
  let warningRedirect;
  const worker=stagingWorker(async(url,options)=>{
    sources.push(url.href);
    assert.equal(options.redirect,'manual');
    assert.deepEqual(Object.keys(options.headers),url.hostname==='news.google.com'?['Accept','User-Agent']:['Accept']);
    if(fail) return new Response('<html>',{headers:{'Content-Type':'text/html'}});
    if(warningRedirect&&url.hostname==='weather.metoffice.gov.uk') return Response.redirect(warningRedirect,301);
    return ['news.google.com','weather.metoffice.gov.uk','www.metoffice.gov.uk'].includes(url.hostname)
      ?new Response('<rss><channel/></rss>',{headers:{'Content-Type':'application/rss+xml'}})
      :Response.json({results:[{name:'London'}]});
  });
  const env={ALPINE_PUBLIC_BROWSE:'true',INTELLIGENCE:{async fetch(req){
    assert.ok(new URL(req.url).pathname.endsWith('/staging/access'));
    return new Response(null,{status:req.headers.get('X-V135-Access-Assertion')==='fixture-only'?204:401});
  }}};
  const headers={'Cf-Access-Jwt-Assertion':'fixture-only',Cookie:'unrelated=private'};
  for(const path of [places,news,warnings]){
    assert.ok(!PUBLIC_PATHS.includes(path.split('?')[0]));
    assert.equal((await worker.fetch(new Request(host+path),env)).status,401);
    assert.equal((await worker.fetch(new Request(host+path,{headers:{'Cf-Access-Jwt-Assertion':'rejected'}}),env)).status,401);
    assert.equal((await worker.fetch(new Request(host+path,{headers:{...headers,Origin:'https://other.example'}}),env)).status,403);
  }
  assert.equal(sources.length,0);
  assert.equal((await worker.fetch(new Request(host+places.replace('open-meteo','arbitrary'),{headers}),env)).status,400);
  const diagnostic='/app/live-feed-check';
  assert.ok(!PUBLIC_PATHS.includes(diagnostic));
  assert.equal((await worker.fetch(new Request(host+diagnostic),env)).status,401);
  const geo=await worker.fetch(new Request(host+places+'&url=https://example.com',{headers}),env);
  assert.equal(geo.headers.get('Cache-Control'),'private, no-store');
  assert.equal((await geo.json()).results[0].name,'London');
  assert.equal((await worker.fetch(new Request(host+news,{headers}),env)).status,200);
  assert.equal((await worker.fetch(new Request(host+'/api/news-rss?source=published',{headers}),env)).status,200);
  assert.equal((await worker.fetch(new Request(host+warnings,{headers}),env)).status,200);
  assert.equal((await worker.fetch(new Request(host+warnings+'&url=https://example.com',{headers}),env)).status,400);
  assert.deepEqual(sources,[
    'https://geocoding-api.open-meteo.com/v1/search?name=London&count=30&language=de',
    'https://news.google.com/rss/search?q=Winterthur&hl=de-CH&gl=CH&ceid=CH%3Ade',
    'https://raw.githubusercontent.com/sebastiansalomonsvoboda/smart-security-web/main/news.json',
    'https://weather.metoffice.gov.uk/public/data/PWSCache/WarningsRSS/Region/se'
  ]);
  warningRedirect='https://unapproved.example/public/data/PWSCache/WarningsRSS/Region/se';
  assert.equal((await worker.fetch(new Request(host+warnings,{headers}),env)).status,502);
  assert.equal(sources.length,5);
  warningRedirect='https://www.metoffice.gov.uk/public/data/PWSCache/WarningsRSS/Region/se';
  assert.equal((await worker.fetch(new Request(host+warnings,{headers}),env)).status,200);
  assert.equal(sources.at(-1),warningRedirect);
  fail=true;
  const broken=await worker.fetch(new Request(host+news,{headers}),env);
  assert.equal(broken.status,502);
  assert.deepEqual(await broken.json(),{error:'source_unavailable',upstreamStatus:200,reason:'content_type'});
  const probe=await worker.fetch(new Request(host+diagnostic,{headers}),env);
  assert.equal(probe.status,200);
  assert.equal(probe.headers.get('Cache-Control'),'private, no-store');
  const diagnostics=await probe.json();
  assert.equal(diagnostics.access,'verified_by_backend');
  assert.equal(diagnostics.results.length,5);
  assert.ok(diagnostics.results.every(item=>item.status===502&&item.reason==='content_type'));
  assert.doesNotMatch(JSON.stringify(diagnostics),/London|Winterthur|fixture-only|https:/);
});

test('private travel candidate and US warning adapter retain Access and scope upstream data',async()=>{
  const {stagingWorker,PUBLIC_PATHS}=await import('../staging/worker.mjs');
  const host='https://v138-test.alpine-eye.com';
  let calls=0;
  const worker=stagingWorker(async(target,options)=>{
    calls++;
    assert.equal(target.origin,'https://api.weather.gov');
    assert.equal(target.pathname,'/alerts/active');
    assert.equal(target.searchParams.get('point'),'40.713,-74.006');
    assert.deepEqual(Object.keys(options.headers).sort(),['Accept','User-Agent']);
    return Response.json({type:'FeatureCollection',features:[]});
  });
  const env={
    ALPINE_PUBLIC_BROWSE:'true',ALPINE_TRAVEL_TEST:'true',
    INTELLIGENCE:{fetch:async req=>new Response(null,{status:req.headers.get('X-V135-Access-Assertion')==='test-account'?204:401})},
    ASSETS:{fetch:async req=>new Response('private '+new URL(req.url).pathname)}
  };
  const path='/api/news-rss?source=nws&lat=40.713&lon=-74.006';
  const headers={'Cf-Access-Jwt-Assertion':'test-account',Cookie:'private=not-for-upstream'};
  const send=(path,headers={},origin=host)=>worker.fetch(new Request(origin+path,{headers}),env);
  assert.equal(PUBLIC_PATHS.length,27);
  for(const route of ['/','/app','/travel-acceptance.html','/travel-acceptance.js',path])assert.equal((await send(route)).status,401);
  assert.equal((await send(path,{...headers,Origin:'https://other.example'})).status,403);
  assert.equal((await send(path+'&target=unknown',headers)).status,400);
  assert.equal((await send(path.replace('40.713','99'),headers)).status,400);
  assert.equal(calls,0);
  assert.equal(await (await send('/app',headers)).text(),'private /');
  const acceptance=await send('/travel-acceptance.html',headers);
  assert.equal(acceptance.status,200);
  assert.match(acceptance.headers.get('Content-Security-Policy'),/connect-src 'self'/);
  assert.equal((await send('/travel-acceptance.html',headers,'https://security.alpine-eye.com')).status,404);
  const response=await send(path,headers);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Cache-Control'),'private, no-store');
  assert.deepEqual(await response.json(),{type:'FeatureCollection',features:[]});
  assert.equal(calls,1);
});
