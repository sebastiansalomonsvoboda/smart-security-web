const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {extname,join}=require('node:path');
const {chromium,devices}=require('playwright');

test('guest browser has no protected storage, camera or account UI access',async()=>{
  execFileSync(process.execPath,['staging/build.mjs','--domain','--public-visitor'],{env:{...process.env,ALPINE_PARTNER_EMAIL:''}});
  const assets='staging/.visitor-assets';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage(devices['iPhone 13']);
    await page.addInitScript(()=>{
      localStorage.setItem('ss-city','PRIVATE-SESSION-ONLY');
      localStorage.setItem('ss-country','CH');
    });
    const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin!=='https://security.alpine-eye.com') return route.abort();
      if(url.pathname==='/api/occupancy') return route.fulfill({json:{version:2,entries:{}}});
      if(url.pathname.startsWith('/api/')) return route.fulfill({status:401});
      const name=url.pathname==='/'?'visitor.html':url.pathname==='/app'?'index.html':url.pathname.slice(1);
      try{return route.fulfill({contentType:types[extname(name)]||'application/octet-stream',body:readFileSync(join(assets,name))});}
      catch{return route.fulfill({status:404});}
    });
    await page.goto('https://security.alpine-eye.com/');
    assert.equal(await page.locator('#ae-visitor-session').getAttribute('href'),'/app');
    const navigation=await page.locator('.bottom-nav').boundingBox();
    assert.ok(navigation.y+navigation.height<=page.viewportSize().height);
    await page.locator('[data-tab="travel"]').click();
    assert.doesNotMatch(await page.locator('#screen').innerText(),/PRIVATE-SESSION-ONLY/);
    assert.ok(await page.locator('.travel-mini-sos').isVisible());
    await page.locator('[data-tab="emergency"]').click();
    assert.ok(await page.locator('#screen .ss-sos').isVisible());
    await page.locator('[data-tab="home"]').click();
    await page.locator('.hero [data-go="liveview"]').click();
    await page.waitForURL('**/app');
    assert.equal(await page.locator('#ae-visitor-session').getAttribute('href'),'/cdn-cgi/access/logout');
    await page.locator('[data-tab="travel"]').click();
    assert.equal(await page.locator('#travel-city').inputValue(),'PRIVATE-SESSION-ONLY');
  }finally{await browser.close();}
});
