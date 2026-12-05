const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {extname,join}=require('node:path');
const {chromium,webkit,devices}=require('playwright');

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
      if(url.pathname==='/app'&&route.request().method()==='HEAD') return route.fulfill({status:401});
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

for(const [engine,browserType] of [['Chromium',chromium],['WebKit',webkit]]){
  test(engine+' account control stays compact and follows the server session',{
    skip:engine==='WebKit'&&!process.env.V139_WEBKIT
  },async()=>{
    const browser=await browserType.launch(engine==='Chromium'?{executablePath:process.env.CHROMIUM_PATH||undefined}:{});
    try{
      for(const width of [320,390]){
        const page=await browser.newPage({...devices['iPhone 13'],viewport:{width,height:740}});
        let signedIn=false;
        await page.route('**/*',route=>{
          const {origin,pathname}=new URL(route.request().url());
          if(origin!=='https://security.alpine-eye.com') return route.abort();
          if(pathname==='/app'&&route.request().method()==='HEAD'){
            // WebKit interception cannot synthesize redirects. Exercise the
            // alternate denial status there; Chromium covers the Access redirect.
            if(signedIn) return route.fulfill({status:200});
            return route.fulfill(engine==='WebKit'?{status:401}:{status:302,headers:{Location:'/fixture-sign-in'}});
          }
          if(pathname==='/app') signedIn=true;
          if(pathname==='/cdn-cgi/access/logout'){
            signedIn=false;
            return route.fulfill({contentType:'text/html',body:"<script>location.replace('/')</script>"});
          }
          const name=({'/':'visitor.html','/app':'index.html'})[pathname]||pathname.slice(1);
          const contentType=({'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.json':'application/json'})[extname(name)];
          try{return route.fulfill({contentType,body:readFileSync(join('staging/.visitor-assets',name))});}
          catch{return route.fulfill({status:404});}
        });
        await page.goto('https://security.alpine-eye.com/');
        const summary=page.locator('.ae-account summary');
        const link=page.locator('#ae-visitor-session');
        const [logo,language,account]=await Promise.all(['.ae-monogram','#langToggle','.ae-account summary'].map(selector=>page.locator(selector).boundingBox()));
        assert.ok(account.width>=44&&account.height>=44&&account.x+account.width<=width);
        assert.ok(logo.x<language.x&&language.x+language.width<=account.x);
        assert.ok(Math.abs(logo.width/logo.height-154.11902/56.59015)<0.02);
        assert.equal(await link.isVisible(),false);
        for(const [lang,label] of [['fr','Se connecter'],['it','Accedi'],['en','Sign in'],['de','Anmelden']]){
          await page.evaluate(lang=>{document.documentElement.lang=lang;},lang);
          await summary.click();
          assert.equal(await link.innerText(),label);
          const menu=await link.boundingBox();
          assert.ok(menu.x>=0&&menu.x+menu.width<=width);
          await summary.press('Escape');
          assert.equal(await link.isVisible(),false);
        }
        await summary.click();
        await link.click();
        await page.waitForURL('**/app');
        assert.equal(await link.getAttribute('href'),'/cdn-cgi/access/logout');
        await page.goto('https://security.alpine-eye.com/');
        await page.waitForFunction(()=>document.querySelector('.ae-account').dataset.signedIn==='true');
        await summary.click();
        await link.click();
        await page.waitForURL('https://security.alpine-eye.com/');
        await page.waitForFunction(()=>document.querySelector('.ae-account').dataset.signedIn==='false');
        assert.equal(await link.getAttribute('href'),'/app');
        assert.doesNotMatch(await page.locator('header').innerText(),/Cloudflare/);
        await page.close();
      }
    }finally{await browser.close();}
  });
}
