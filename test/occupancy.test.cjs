const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {chromium}=require('playwright');

test('occupancy accepts only registered, fresh aggregate data and projects the public fields',async()=>{
  const {locations,normalizeOccupancy,occupancyResponse,parseOperatorPercent}=await import('../occupancy/data.mjs');
  const now=Date.parse('2026-12-03T12:00:00Z');
  const source={method:'aggregated_count',quality:'verified',maxAgeMs:60000};
  const location={...locations[0],source};
  const reading={min:3,max:8,uncertainty:2,method:'aggregated_count',updatedAt:'2026-12-03T11:59:50Z'};
  assert.deepEqual(normalizeOccupancy(location,{...reading,privateField:'discard'},now),reading);
  assert.equal(normalizeOccupancy(locations[0],reading,now),null);
  for(const changes of [
    {min:9},{max:-1},{uncertainty:0.3},{method:'validated_model'},
    {updatedAt:'2026-12-03T12:01:00Z'},{updatedAt:'2026-12-03T11:58:00Z'},{updatedAt:'soon'}
  ]) assert.equal(normalizeOccupancy(location,{...reading,...changes},now),null);
  assert.equal(parseOperatorPercent('<b>54%</b> Besucher-<br>aufkommen'),54);
  assert.equal(parseOperatorPercent('101% Besucheraufkommen'),null);
  assert.equal(parseOperatorPercent('54% Rabatt'),null);
  assert.equal(parseOperatorPercent('54% Besucheraufkommen 22% Besucheraufkommen'),null);
  const original=global.fetch; global.fetch=async()=>new Response('54% Besucher- aufkommen');
  try {const result=await (await occupancyResponse({fetch(){assert.fail('unapproved feed called');}})).json();assert.equal(result.operatorFortyseven.percent,54);} finally {global.fetch=original;}
});

test('authenticated staging serves an empty occupancy feed and anonymous requests are denied',async()=>{
  const {default:worker}=await import('../staging/worker.mjs');
  const url='https://staging.example.test/api/occupancy';
  const env={INTELLIGENCE:{fetch:async()=>new Response(null,{status:204})}};
  assert.equal((await worker.fetch(new Request(url),env)).status,401);
  const headers={'Cf-Access-Jwt-Assertion':'fixture'};
  const original=global.fetch; global.fetch=async()=>new Response('unavailable',{status:503});
  try {assert.deepEqual(await (await worker.fetch(new Request(url,{headers}),env)).json(),{});} finally {global.fetch=original;}
  assert.equal((await worker.fetch(new Request(url,{headers,method:'POST'}),env)).status,405);
});

test('LIVE TRACKER renders all three unapproved locations in four languages on mobile',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for(const [lang,status] of Object.entries({
      de:'Messwert fehlt',en:'Measurement unavailable',fr:'Mesure indisponible',it:'Misurazione non disponibile'
    })){
      const page=await browser.newPage({viewport:{width:390,height:844}});
      try {
        let feedCalls=0;
        let operatorAvailable=false;
        await page.addInitScript(lang=>{
          localStorage.setItem('ss-lang',lang);
          if(lang==='it') Intl.DisplayNames=undefined;
          AbortSignal.timeout=undefined;
        },lang);
        await page.route('**/*',route=>{
          const url=new URL(route.request().url());
          if(url.hostname!=='app.example.test') return route.abort();
          if(url.pathname==='/api/occupancy'){feedCalls++;return route.fulfill({json:operatorAvailable?{operatorFortyseven:{percent:54,retrievedAt:new Date().toISOString()}}:{}});}
          const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
          const type=file.endsWith('.html')?'text/html':/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':'application/json';
          try{return route.fulfill({body:readFileSync(file),contentType:type});}
          catch{return route.fulfill({status:404});}
        });
        await page.goto('https://app.example.test/');
        await page.locator('[data-tab="more"]').click();
        await page.locator('[data-go="occupancy"]').click();
        await page.locator('[data-occupancy]').evaluate(root=>window.ssOccupancy.mount(root,document.documentElement.lang));
        assert.equal(await page.locator('.ss-occ-nav').count(),1);
        assert.deepEqual(await page.locator('.ss-occupancy-card h2').allTextContents(),[
          'FORTYSEVEN Thermalbad Baden','Heisser Brunnen Baden','Heisser Brunnen Ennetbaden'
        ]);
        assert.equal(await page.getByText(status,{exact:true}).count(),1);
        assert.deepEqual(await page.locator('.ss-occupancy-card .ss-occ-reading').allTextContents(),['—','—','—']);
        assert.equal(await page.locator('.ss-occupancy-card .ss-occ-external').getAttribute('href'),'https://www.fortyseven.ch/');
        assert.equal(await page.locator('.ss-occupancy-card a').count(),5);
        assert.equal(await page.locator('.ss-occupancy-card a[href="https://www.ennetbaden.ch/freizeit/heisse-brunnen/"]').count(),1);
        assert.equal(await page.locator('.ss-occ-nav [data-go="liveview"]').count(),1);
        assert.equal(await page.locator('.ss-occupancy-card[open]').count(),0);
        assert.equal(await page.locator('.ss-occ-country-title').count(),1);
        assert.equal(await page.locator('.ss-occ-city-title').count(),2);
        await page.locator('#ss-occ-search').fill('Ennetbaden');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),1);
        await page.locator('.ss-occupancy-card:visible summary').click();
        assert.equal(await page.locator('.ss-occupancy-card:visible[open] a:visible').count(),2);
        assert.equal(await page.locator('.ss-occupancy-card:visible[open] dl:visible').count(),0);
        assert.equal(await page.locator('.ss-occupancy-card:visible[open] .ss-occ-reading:visible').count(),0);
        assert.equal(await page.locator('.ss-occ-band:visible').count(),0);
        await page.locator('#ss-occ-search').fill('not-a-location');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),0);
        await page.locator('#ss-occ-search').fill('');
        assert.equal(await page.locator('.ss-occupancy-card:visible').count(),3);
        assert.ok(feedCalls>=1);
        assert.equal(await page.locator('.ss-occupancy').evaluate(node=>node.scrollWidth>node.clientWidth),false);
        operatorAvailable=true;
        await page.locator('.ss-occ-nav [data-go="liveview"]').click();
        await page.locator('#screen [data-go="occupancy"]').click();
        assert.equal(await page.locator('.ss-occupancy-card').count(),3);
        await page.locator('.ss-occ-reading').filter({hasText:'54'}).waitFor({state:'visible'});
        assert.equal(await page.locator('.ss-occ-band:visible').count(),1);
        assert.equal(await page.locator('.ss-occupancy-card[open]').count(),0);
        assert.equal(await page.locator('.ss-occupancy-card a:visible').count(),0);
        assert.doesNotMatch(await page.locator('.topbar').innerText(),/\bV\d{2,}\b/);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
});
