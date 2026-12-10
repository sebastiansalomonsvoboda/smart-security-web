const assert=require('node:assert/strict');
const {readFileSync,mkdirSync}=require('node:fs');
const {test}=require('node:test');
const {chromium,webkit,devices}=require('playwright');

const now=Date.parse('2026-12-04T12:00:00Z');
const header='uid,name,currentfill,retrievaltime,occupancy_icons\n';
const csv=header+'city,"Hallenbad City",12,2026-12-04 12:55:00+0100,2\n'+
  'oerlikon,Hallenbad Oerlikon,0,2026-12-04T11:55:00Z,1\n'+
  'leimbach,Hallenbad Leimbach,,2026-12-04T11:55:00Z,\n'+
  'blaesi,Hallenbad Bläsi,5,2026-12-04T11:55:00,2\n'+
  'kaeferberg,Wärmebad Käferberg,4,2026-02-30T11:55:00Z,2\n'+
  'not-reviewed,Unknown location,5,2026-12-04T11:55:00Z,2\n';

test('Zürich source uses valid explicit observations and keeps counts distinct from percentages',async()=>{
  const {parseZurichReadings,normalizeOccupancy,locations,occupancyStatus,occupancyLevel}=await import('../occupancy/data.mjs');
  const readings=parseZurichReadings(csv,now);
  const city=locations.find(location=>location.id==='ch-zurich-city');
  const reading=readings[city.id];
  assert.deepEqual({...readings},{
    'ch-zurich-city':{method:'sensor_count',updatedAt:'2026-12-04T11:55:00.000Z',visitors:12},
    'ch-zurich-oerlikon':{method:'sensor_count',updatedAt:'2026-12-04T11:55:00.000Z',visitors:0}
  });
  assert.throws(()=>parseZurichReadings('<html>error</html>',now));
  assert.throws(()=>parseZurichReadings(header+'x,"unterminated',now));
  assert.equal(normalizeOccupancy(locations[0],reading,now),null);
  assert.equal(normalizeOccupancy(city,{...reading,updatedAt:'2026-12-04T12:00:01Z'},now),null);
  const entry={state:'ok',reading};
  assert.equal(occupancyStatus(city,null,null,now),'loading');
  assert.equal(occupancyStatus(city,{state:'missing'},null,now),'missing');
  assert.equal(occupancyStatus(city,{state:'error'},null,now),'error');
  assert.equal(occupancyStatus(city,entry,reading,now),'fresh');
  assert.equal(occupancyStatus(city,entry,reading,now+30*60_000),'stale');
  assert.equal(occupancyStatus(city,{state:'error'},reading,now),'stale');
  assert.equal(occupancyStatus(city,entry,normalizeOccupancy(city,{...reading,closed:true},now),now),'closed');
  assert.equal(occupancyLevel(city.source,12),'unknown');
  assert.deepEqual([0,30,60,85,100].map(percent=>occupancyLevel({thresholds:[30,60,85]},percent)),
    ['low','medium','high','veryHigh','veryHigh']);
});

test('Zürich feed follows only documented HTTPS origins',async()=>{
  const {fetchZurichCsv,zurichFeed}=await import('../occupancy/data.mjs');
  const allowed='https://ckan-prod.zurich.datopian.com/test.csv';
  const attempts=[];
  assert.equal(await fetchZurichCsv(async url=>{
    attempts.push(url);
    return url===zurichFeed?Response.redirect(allowed,302):new Response(csv);
  }),csv);
  assert.deepEqual(attempts,[zurichFeed,allowed]);
  await assert.rejects(fetchZurichCsv(async url=>{
    assert.equal(url,zurichFeed);
    return Response.redirect('https://unapproved.example/test.csv',302);
  }),/unverified origin/);
});

test('authenticated Worker uses the CC0 endpoint once per cache window and reports upstream failure',async()=>{
  const {createOccupancyService,zurichFeed}=await import('../occupancy/data.mjs');
  const {stagingWorker}=await import('../staging/worker.mjs');
  let calls=0,time=now;
  const service=createOccupancyService(async(url,init)=>{
    assert.equal(url,zurichFeed);
    assert.equal(init.redirect,'manual');
    return ++calls===1 ? new Response(csv) : new Response('',{status:503});
  },()=>time);
  const [first,second]=await Promise.all([service(),service()]);
  assert.equal(calls,1);
  assert.equal(first.headers.get('cache-control'),'private, no-store');
  assert.equal(first.headers.get('access-control-allow-origin'),null);
  assert.equal((await first.json()).entries['ch-zurich-city'].reading.visitors,12);
  assert.equal((await second.json()).entries['ch-zurich-leimbach'].state,'missing');
  time+=60_001;
  assert.equal((await (await service()).json()).entries['ch-zurich-city'].state,'error');
  await service();
  assert.equal(calls,2);

  let external=0;
  const worker=stagingWorker(async url=>{
    assert.equal(url,zurichFeed);
    external++;
    const fresh=new Date(Date.now()-1000).toISOString();
    return new Response(header+'city,Hallenbad City,12,'+fresh+',2\n');
  });
  const url='https://staging.example.test/api/occupancy';
  const env={INTELLIGENCE:{fetch:async()=>new Response(null,{status:204})}};
  assert.equal((await worker.fetch(new Request(url),env)).status,401);
  assert.equal(external,0);
  const headers={'Cf-Access-Jwt-Assertion':'fixture'};
  assert.equal((await worker.fetch(new Request(url,{headers,method:'POST'}),env)).status,405);
  const paused=await worker.fetch(new Request(url,{headers}),env);
  assert.deepEqual(await paused.json(),{version:2,enabled:false,entries:{}});
  assert.equal(external,0);
  const response=await worker.fetch(new Request(url,{headers}),{...env,V138_OCCUPANCY_FEEDS_ENABLED:'true'});
  assert.equal(response.status,200);
  assert.equal((await response.json()).entries['ch-zurich-city'].reading.visitors,12);
  assert.equal(external,1);
});

const modes=[
  ['de',devices['iPhone 13'],'Aktuelle Messwerte','Standortinformationen','Historische Messung','Live-Messung'],
  ['en',devices['Pixel 7'],'Current measurements','Location information','Historical measurement','Live measurement'],
  ['fr',devices['iPhone 13'],'Mesures actuelles','Informations sur le site','Mesure historique','Mesure en direct'],
  ['it',{viewport:{width:1440,height:900}},'Misurazioni attuali','Informazioni sul luogo','Misurazione storica','Misurazione in diretta']
];

test('directory, refresh, states, fallback and About in four locales',async()=>{
  const engine=process.env.OCCUPANCY_WEBKIT==='true'?webkit:chromium;
  const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH || undefined}:{});
  const artifacts=process.env.OCCUPANCY_SCREENSHOTS;
  if (artifacts) mkdirSync(artifacts,{recursive:true});
  try {
    for(const [lang,device,current,info,last,live] of modes){
      const page=await browser.newPage(device);
      try {
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        let feedCalls=0,mode='fresh';
        await page.clock.install();
        await page.addInitScript(lang=>localStorage.setItem('ss-lang',lang),lang);
        await page.route('**/*',route=>{
          const url=new URL(route.request().url());
          if(url.hostname!=='app.example.test') return route.abort();
          if(url.pathname==='/api/occupancy'){
            feedCalls++;
            if (mode==='failure') return route.fulfill({status:503,json:{error:'unavailable'}});
            const updatedAt=new Date(Date.now()-(mode==='stale'?35*60_000:60_000)).toISOString();
            const entry=mode==='missing'?{state:'missing'}:{state:'ok',reading:{updatedAt,method:'sensor_count',visitors:mode==='second'?18:12,closed:mode==='closed'}};
            return route.fulfill({json:{version:2,entries:{'ch-zurich-city':entry}}});
          }
          const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
          const type=file.endsWith('.html')?'text/html':/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'application/json';
          try{return route.fulfill({body:readFileSync(file),contentType:type});}
          catch{return route.fulfill({status:404});}
        });
        await page.goto('https://app.example.test/');
        assert.doesNotMatch(await page.locator('[data-ae-header]').innerText(), /V13[789]/);
        assert.equal(await page.title(),'ALPINE EYE SECURITY');
        assert.equal(await page.locator('#ss53-home-news').isVisible(),true);
        assert.equal(await page.locator('#ss88-tip').isVisible(),true);
        assert.equal(await page.locator('.ae-home-partner').isVisible(),true);
        assert.equal(await page.locator('#ss53-home-news #load-news').isVisible(),true);
        await page.locator('[data-tab="more"]').click();
        const about=page.locator('[data-ae-about]');
        await about.locator('..').locator('..').locator(':scope > summary').click();
        assert.equal(await about.locator('small').isVisible(),false);
        await about.locator('summary').click();
        assert.match(await about.locator('small').innerText(),/V139/);
        await page.locator('[data-go="occupancy"]').click();
        const city=page.locator('[data-location="ch-zurich-city"]');
        const operator=page.locator('[data-location="ch-baden-fortyseven"]');
        await page.locator('[data-location="ch-zurich-city"][data-state=fresh]').waitFor();
        assert.equal(await page.locator('.ss-occupancy-card').count(),33);
        const mall=page.locator('[data-location="ch-winterthur-neuwiesen"]');
        assert.equal(await mall.getAttribute('data-state'),'info');
        assert.equal(await mall.locator('.ss-occ-reading').isVisible(),false);
        assert.equal(await operator.getAttribute('data-state'),'external');
        assert.equal(await operator.locator('.ss-occ-external').getAttribute('href'),'https://www.fortyseven.ch/');
        assert.equal(await operator.locator('.ss-occ-reading').isVisible(),false);
        assert.match(await city.locator('.ss-occ-reading').innerText(),/^12/);
        assert.match(await city.locator('.ss-occ-status').innerText(),new RegExp(live));
        assert.equal(await city.locator('.ss-occ-band').isVisible(),false);
        assert.equal(await city.locator('.ss-occ-percent').isVisible(),false);
        assert.match(await city.locator('.ss-occ-source').innerText(),/Open Data Zürich.*|Europe\/Zurich/);
        assert.equal(await city.locator('.ss-occ-trend svg').count(),0);

        const cityFilter=page.locator('.ss-occ-place-controls select');
        await cityFilter.selectOption('Winterthur');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),4);
        await cityFilter.selectOption('');
        if(engine===chromium&&lang==='de'){
          await page.context().grantPermissions(['geolocation'],{origin:'https://app.example.test'});
          await page.context().setGeolocation({latitude:47.499,longitude:8.729,accuracy:50});
          await page.locator('.ss-occ-place-controls button').click();
          await page.waitForFunction(()=>document.querySelector('.ss-occ-place-controls select').value==='Winterthur');
          assert.equal(await page.locator('.ss-occupancy-card:visible').count(),4);
          await cityFilter.selectOption('');
        }
        const search=page.locator('#ss-occ-search');
        const filter=page.locator('.ss-occ-controls select').first();
        await search.fill('Ennetbaden Aargau CH');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),1);
        await search.fill('Zurich Hallenbad City');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),1);
        await search.fill(await city.locator('.ss-occ-tag').textContent().then(text=>text.split(' · ')[0]));
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),26);
        await search.fill('');
        await filter.selectOption({label:info});
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),13);
        await filter.selectOption({label:current});
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),1);
        await city.locator('summary').click();
        assert.match(await city.locator('dd').allTextContents().then(values=>values.join(' ')),/Open Data Zürich.*Europe\/Zurich/);
        if(artifacts) {
          await filter.selectOption({label:info});
          await operator.locator('summary').click();
          await page.screenshot({path:artifacts+'/tracker-'+lang+'.png'});
          await filter.selectOption('all');
        }
        await filter.selectOption('all');

        mode='failure';
        const refresh=page.locator('.ss-occ-controls button');
        await refresh.click();
        await city.locator('.ss-occ-status').getByText(last,{exact:false}).waitFor();
        assert.equal(await city.getAttribute('data-state'),'stale');
        assert.match(await city.locator('.ss-occ-reading').innerText(),/^12/);
        assert.equal(await city.getAttribute('data-level'),'unknown');
        mode='second';
        await refresh.click();
        await city.locator('.ss-occ-reading').getByText(/^18/).waitFor();
        assert.equal(await city.locator('.ss-occ-trend svg path').count(),1);
        assert.equal(await city.locator('.ss-occ-trend svg circle').count(),2);
        assert.equal(await city.locator('.ss-occ-chart-times span').count(),2);
        mode='closed';
        await page.clock.fastForward(61_000);
        await city.and(page.locator('[data-state=closed]')).waitFor();
        assert.equal(await city.locator('.ss-occ-reading').isVisible(),false);
        assert.equal(feedCalls,4);
        mode='stale';
        await refresh.click();
        await city.and(page.locator('[data-state=stale]')).waitFor();
        mode='missing';
        await refresh.click();
        await city.locator('.ss-occ-status').getByText(last,{exact:false}).waitFor();
        const overflow=await page.locator('.ss-occupancy').evaluate(node=>{
          if(node.scrollWidth<=node.clientWidth)return null;
          const bounds=node.getBoundingClientRect();
          const elements=[...node.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>bounds.right+1)
            .slice(0,8).map(el=>el.tagName+'.'+el.getAttribute('class'));
          return {scroll:node.scrollWidth,width:node.clientWidth,elements};
        });
        assert.equal(overflow,null,JSON.stringify(overflow));
        assert.deepEqual(errors,[]);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
});


test('person count takes priority; estimates require a reviewed basis and never invent counts',async()=>{
 const {occupancyPresentation}=await import('../occupancy/data.mjs');
 const location={source:{}};
 assert.deepEqual(occupancyPresentation(location,{method:'sensor_count',visitors:0,percent:12}),{kind:'sensor_count',visitors:0,percent:undefined});
 assert.deepEqual(occupancyPresentation(location,{method:'validated_model',min:70,max:110}),{kind:'estimate',min:70,max:110,percent:undefined});
 assert.deepEqual(occupancyPresentation(location,{method:'operator',percent:42,capacity:200}),{kind:'none',percent:undefined});
 assert.deepEqual(occupancyPresentation({source:{percentBasis:'concurrent_people',percentTolerancePoints:5}},{method:'operator',percent:42,capacity:200}),{kind:'estimate',min:74,max:94,percent:42});
 assert.deepEqual(occupancyPresentation(location,{method:'sensor_count',closed:true,visitors:100}),{kind:'none'});
 assert.deepEqual(occupancyPresentation(location,null),{kind:'none'});
});
