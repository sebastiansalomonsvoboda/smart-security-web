const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {chromium}=require('playwright');

test('LIVE TRACKER renders all three unapproved locations in four languages on mobile',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for(const [lang,status] of Object.entries({
      de:'Keine freigegebenen Daten',en:'No authorised data',fr:'Aucune donnée autorisée',it:'Nessun dato autorizzato'
    })){
      const page=await browser.newPage({viewport:{width:390,height:844}});
      try {
        let feedCalls=0;
        await page.addInitScript(lang=>{localStorage.setItem('ss47-lang',lang);localStorage.setItem('ss-lang',lang==='de'?'de':'en');},lang);
        await page.route('**/*',route=>{
          const url=new URL(route.request().url());
          if(url.hostname!=='app.example.test') return route.abort();
          if(url.pathname==='/api/occupancy'){feedCalls++;return route.fulfill({json:{}});}
          const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
          const type=file.endsWith('.html')?'text/html':/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':'application/json';
          try{return route.fulfill({body:readFileSync(file),contentType:type});}
          catch{return route.fulfill({status:404});}
        });
        await page.goto('https://app.example.test/');
        await page.locator('[data-tab="more"]').click();
        await page.locator('[data-go="occupancy"]').click();
        assert.deepEqual(await page.locator('.ss-occupancy-card h2').allTextContents(),[
          'Heisser Brunnen Baden','Heisser Brunnen Ennetbaden','FORTYSEVEN Thermalbad Baden'
        ]);
        assert.equal(await page.getByText(status,{exact:true}).count(),3);
        assert.equal(await page.locator('.ss-occupancy-card a').getAttribute('href'),'https://www.fortyseven.ch/');
        assert.equal(feedCalls,0);
        assert.equal(await page.locator('.ss-occupancy-card dd').count(),15);
        assert.equal(await page.locator('[data-tab="more"]').getAttribute('aria-current'),'page');
        assert.equal(await page.locator('.ss-occupancy').evaluate(node=>node.scrollWidth>node.clientWidth),false);
        await page.locator('.ss-occupancy [data-go="more"]').click();
        assert.equal(await page.locator('[data-go="liveview"]').isVisible(),true);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
});
