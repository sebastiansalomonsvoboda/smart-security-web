const assert = require('node:assert/strict');
const {test} = require('node:test');
const {execFileSync} = require('node:child_process');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {chromium,webkit} = require('playwright');
const root = path.join(__dirname,'..');

test('closed domain Safety-Bot keeps compact controls and a usable composer',async()=>{
  execFileSync(process.execPath,['staging/build.mjs','--domain'],{cwd:root});
  const assets=path.join(root,'staging','.domain-assets');
  const browser=process.env.ALPINE_WEBKIT==='1' ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    for (const width of [320,390]) {
      const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
      try {
        await page.addInitScript(()=>localStorage.setItem('ss-lang','de'));
        await page.route('**/*',async route=>{
          const url=new URL(route.request().url());
          if(url.origin!=='https://security.alpine-eye.com') return route.abort();
          if(url.pathname==='/multi-advisories.json') {
            const now=new Date().toISOString();
            const feed=JSON.parse(readFileSync(path.join(assets,'multi-advisories.json'),'utf8'));
            feed.sources.CA.checked_at=now;
            feed.sources.CA.generated=now;
            feed.sources.CA.countries.CH={level:0,updated:now,url:'https://travel.gc.ca/destinations/switzerland'};
            return route.fulfill({json:feed});
          }
          if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/v135-stage/')) return route.fulfill({status:503,json:{error:'not_ready'}});
          const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
          const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
          try { return route.fulfill({contentType:types[path.extname(name)]||'application/octet-stream',body:readFileSync(path.join(assets,name))}); } catch { return route.fulfill({status:404,body:''}); }
        });
        await page.goto('https://security.alpine-eye.com/');
        assert.match(await page.locator('.brand-title').textContent(),/ALPINE EYE SECURITY/);
        assert.equal(await page.locator('#ss53-home-news').isVisible(),true);
        assert.match(await page.locator('#ss53-home-news h2').textContent(),/Tagesmeldung/);
        assert.equal(await page.locator('#ss88-tip').isVisible(),true);
        assert.equal(await page.locator('[data-ss-ad-slot="home-banner"]').isVisible(),true);
        assert.match(await page.locator('[data-ss-ad-slot="home-banner"]').textContent(),/^Werbeplatz · noch inaktiv$/);
        assert.equal(await page.locator('#load-news').isVisible(),true);
        assert.match(await page.locator('#load-news').textContent(),/Meldungen aktualisieren/i);
        await page.locator('.nav-tab[data-tab="emergency"]').click();
        assert.equal(await page.locator('.ae-sos-guidance').isVisible(),true);
        assert.equal(await page.locator('.ae-home-partner').count(),0);
        await page.locator('.nav-tab[data-tab="travel"]').click();
        assert.match(await page.locator('#newsMount #load-news').textContent(),/Meldungen aktualisieren/i);
        await page.locator('#newsMount .ae-news-status').getByText(/Aktualisierung fehlgeschlagen/).waitFor({state:'attached',timeout:15000}).catch(async()=>{assert.match(await page.locator('#newsMount .ae-news-status').textContent(),/Aktualisierung fehlgeschlagen/);});
        await page.locator('#risk-refresh').evaluate(node=>node.click());
        await page.locator('#riskMount').getByText(/Feed abgerufen/).waitFor({state:'attached',timeout:5000});
        assert.equal(await page.locator('#riskMount a[href="https://travel.gc.ca/destinations/switzerland"]').first().count(),1);
        await page.locator('.nav-tab[data-tab="bot"]').click();
        const menu=page.locator('#ss95-menu');
        await menu.waitFor({state:'visible'});
        assert.equal(await page.locator('#ss94-off').isVisible(),false);
        assert.match(await page.locator('#ss94-mode').textContent(),/KI nicht angebunden/);
        assert.equal(await page.locator('.ss81-form').count(),0);
        assert.equal(await menu.locator('.ss-bot-communication').count(),1);
        assert.equal(await menu.locator('.ss-bot-support').count(),1);
        assert.equal(await menu.locator('.ss-bot-communication').isVisible(),false);
        assert.ok((await page.locator('#chat-input').boundingBox()).width>=width*0.55);
        await menu.locator('summary').first().click();
        assert.equal(await menu.locator('[data-bot-action="speak"]').isVisible(),true);
        await menu.locator('summary').first().press('Escape');
        assert.equal(await menu.evaluate(node=>node.open),false);
        await menu.locator('summary').first().click();
        await page.locator('#chat-input').fill('Hotel unsicher');
        assert.equal(await menu.evaluate(node=>node.open),false);
        const keyboard=await page.evaluate(()=>{
          const vv=window.visualViewport;
          if(!vv) return false;
          Object.defineProperty(vv,'height',{configurable:true,value:window.innerHeight-300});
          vv.dispatchEvent(new Event('resize'));
          return document.documentElement.classList.contains('ss95-keyboard');
        });
        assert.equal(keyboard,true);
        await page.locator('#chat-form button[type="submit"]').click();
        await page.locator('#chatbox .bubble.me').getByText('Hotel unsicher').waitFor({state:'attached',timeout:5000});
        assert.equal(await page.locator('html.ss95-keyboard').count(),0);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
});

for(const profile of [
  {version:'V138',flag:'--enable-ai',assets:'.domain-ai-assets',route:'/api/v135-beta/',entry:'/'},
  {version:'V139',flag:'--private-travel-test',assets:'.travel-test-assets',route:'/api/v135/assistant/',entry:'/app'}
]){
test(profile.version+' private AI reuses the response contract without a browser credential',async()=>{
  execFileSync(process.execPath,['staging/build.mjs','--domain',profile.flag],{cwd:root});
  const assets=path.join(root,'staging',profile.assets);
  const origin='https://v138-test.alpine-eye.com';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    let requests=0;
    await page.addInitScript(()=>localStorage.setItem('ss-lang','de'));
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin) return route.abort();
      if(url.pathname===profile.route+'health') return route.fulfill({json:{ready:true}});
      if(url.pathname===profile.route+'ask'){
        requests++;
        const payload=route.request().postDataJSON();
        assert.equal(payload.question,'Wie kann ich sicher reisen?');
        assert.equal(payload.consent,true);
        assert.equal(Object.hasOwn(payload,'code'),false);
        return route.fulfill({json:{parts:[{text:'Testantwort',links:[]}]}});
      }
      const name=url.pathname===profile.entry?'index.html':url.pathname.slice(1);
      const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json'};
      try{return route.fulfill({contentType:types[path.extname(name)]||'application/octet-stream',body:readFileSync(path.join(assets,name))});}
      catch{return route.fulfill({status:404});}
    });
    await page.goto(origin+profile.entry);
    await page.locator('.nav-tab[data-tab="bot"]').click();
    await page.locator('#ss94-off').click();
    assert.equal(await page.locator('input[type=password]').count(),0);
    await page.locator('.ss81-form [name="consent"]').check();
    await page.locator('.ss81-send').click();
    await page.locator('#chat-input').fill('Wie kann ich sicher reisen?');
    await page.locator('#chat-form button[type=submit]').click();
    await page.locator('#chatbox').getByText('Testantwort',{exact:true}).waitFor({timeout:10000});
    assert.equal(requests,1);
  } finally {await browser.close();}
});
}
