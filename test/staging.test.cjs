const assert = require('node:assert/strict');
const { test } = require('node:test');

test('staging uses one origin and preserves the Access assertion on its private service binding', async () => {
  const { default:worker } = await import('../staging/worker.mjs');
  const origin='https://smart-security-v135-web-staging.smart-security.workers.dev';
  const env={
    INTELLIGENCE:{async fetch(request) {
      assert.equal(new URL(request.url).origin,origin);
      if (!request.headers.has('Cf-Access-Jwt-Assertion')) return Response.json({error:'unauthenticated'},{status:401});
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
  const response=await worker.fetch(new Request(origin+'/api/v135/report',{
    method:'POST',headers:{...headers,Origin:origin,'content-type':'application/json'},
    body:JSON.stringify({city:'Winterthur'})
  }),env);
  assert.deepEqual(await response.json(),{ready:true});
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
    return new Response(null,{status:req.headers.has('Cf-Access-Jwt-Assertion')?200:401});
  }}};
  const headers={'Cf-Access-Jwt-Assertion':'fixture-only'};
  assert.equal((await worker.fetch(new Request(root+'cameras?lat=47.5'),env)).status,401);
  assert.equal((await worker.fetch(new Request(root+'cameras',{method:'POST',headers}),env)).status,404);
  assert.equal((await worker.fetch(new Request(root+'private',{headers}),env)).status,404);
  const result=await worker.fetch(new Request(root+'cameras?lat=47.5',{headers}),env);
  assert.deepEqual(await result.json(),{webcams:[]});
  assert.equal(reads,1);
});
