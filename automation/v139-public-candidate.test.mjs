import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const source=new URL('../web/',import.meta.url);
const {stagingWorker,PUBLIC_ASSETS,PUBLIC_PATHS}=await import(new URL('staging/worker.mjs',source));
const host='https://security.alpine-eye.com';
test('guest and authenticated path matrix preserves the exact 27 exceptions',async()=>{
  const printed=JSON.parse(execFileSync(process.execPath,['automation/v139-visitor-preflight.mjs','paths'],{cwd:source,encoding:'utf8'}));
  assert.deepEqual(printed,PUBLIC_PATHS.map(path_pattern=>({path_pattern,behavior:'public'})));
  assert.equal(new Set(PUBLIC_PATHS).size,27);
  assert.equal(PUBLIC_PATHS.some(path=>path.includes('*')),false);
  const worker=stagingWorker(async()=>new Response('uid,name,currentfill,retrievaltime\ncity,Hallenbad City,12,'+new Date().toISOString()+'\n'));
  const settings={ALPINE_PUBLIC_BROWSE:'true',V138_OCCUPANCY_FEEDS_ENABLED:'true',
    VISITOR_OCCUPANCY_LIMIT:{limit:async()=>({success:true})},
    INTELLIGENCE:{fetch:async req=>new Response(null,{status:req.headers.get('Cf-Access-Jwt-Assertion')==='fixture'?204:401})},
    ASSETS:{fetch:async request=>{
      assert.equal(request.headers.get('Cookie'),null);
      return new Response(request.method==='HEAD'?null:'fixture');
    }}
  };
  const checks=['/app','/app/report-storage','/app/live-feed-check','/api/v135/entitlements','/api/v135/report','/api/v135/weather','/api/v135-beta/health','/api/v139/places','/api/news-rss','/v135-stage/liveview/providers','/datenschutz','/admin','/visitor.html'];
  const headers={'CF-Connecting-IP':'192.0.2.10'};
  const status=async(path,method='GET',env=settings)=> (await worker.fetch(new Request(host+path,{method,headers}),env)).status;
  for(const path of PUBLIC_PATHS){
    assert.equal(await status(path),200,path);
    assert.equal(await status(path,'POST'),401,path);
    if(path!=='/')assert.equal(await status(path+'/unlisted'),401,path);
    if(PUBLIC_ASSETS.has(path))assert.equal(await status(path,'HEAD'),200,path);
  }
  for(const path of checks)assert.equal(await status(path),401,path);
  assert.equal(await status('/','GET',{...settings,ALPINE_PUBLIC_BROWSE:'false'}),401);
  assert.equal((await worker.fetch(new Request(host+'/app',{headers:{'Cf-Access-Jwt-Assertion':'fixture'}}),settings)).status,200);
  const guest=readFileSync(new URL('staging/.visitor-assets/visitor.html',source),'utf8');
  assert.equal(/<script[^>]*src="\.\/v135\.js|serviceWorker\.register|<body[^>]*\bdata-ae-protected-feeds\b/.test(guest),false);
  assert.equal(guest.includes('href="/app"'),true);
});
