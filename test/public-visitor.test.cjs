const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {readFileSync,mkdirSync}=require('node:fs');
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
        // This fixture verifies the network session. The separate update test covers the service worker.
        const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:740},serviceWorkers:'block'});
        const page=await context.newPage();
        let signedIn=false;
        await context.route('**/*',route=>{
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
        assert.equal(await page.locator('[data-ae-header] .ae-account').count(),0);
        await page.locator('.nav-tab[data-tab=more]').click();
        const summary=page.locator('#ae-account-slot .ae-account summary');
        const link=page.locator('#ae-visitor-session');
        const [logo,language,account]=await Promise.all(['.ae-monogram','#langToggle','.ae-account summary'].map(selector=>page.locator(selector).boundingBox()));
        assert.ok(account.width>=44&&account.height>=44&&account.x+account.width<=width);
        assert.ok(logo.x<language.x&&language.x+language.width<=width);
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
        const guest=await context.newPage();
        await guest.goto('https://security.alpine-eye.com/');
        await guest.waitForFunction(()=>document.querySelector('.ae-account').dataset.signedIn==='true');
        await guest.locator('.nav-tab[data-tab=more]').click();
        await guest.locator('.ae-account summary').click();
        await guest.locator('#ae-visitor-session').click();
        await guest.waitForURL('https://security.alpine-eye.com/');
        await guest.waitForFunction(()=>document.querySelector('.ae-account').dataset.signedIn==='false');
        assert.equal(await guest.locator('#ae-visitor-session').getAttribute('href'),'/app');
        assert.doesNotMatch(await guest.locator('header').innerText(),/Cloudflare/);
        await context.close();
      }
    }finally{await browser.close();}
  });
}

test('verified accounts, guest, and encrypted legacy reports stay separated in one profile',async()=>{
  const {generateKeyPairSync,randomBytes}=require('node:crypto');
  const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072});
  const archive=privateKey.export({format:'jwk'});
  const publicArchive=publicKey.export({format:'jwk'});
  const secret=JSON.stringify({archive,accounts:randomBytes(32).toString('base64url')});
  const {stagingWorker}=await import('../staging/worker.mjs');
  const {accountReportStorage}=await import('../staging/report-storage.mjs');
  const host='https://security.alpine-eye.com';
  const claims=sub=>'header.'+Buffer.from(JSON.stringify({iss:'https://fixture.cloudflareaccess.com',sub})).toString('base64url')+'.signature';
  const alice=claims('test-account-A'),bob=claims('test-account-B');
  const env={
    ALPINE_ACCOUNT_REPORT_STORAGE:'true',ALPINE_REPORT_STORAGE_KEYS:secret,
    INTELLIGENCE:{fetch:async request=>new Response(null,{status:[alice,bob].includes(request.headers.get('Cf-Access-Jwt-Assertion'))?204:401})}
  };
  const worker=stagingWorker();
  const request=(token,headers={})=>worker.fetch(new Request(host+'/app/report-storage',{
    headers:{'Cf-Access-Jwt-Assertion':token,...headers}
  }),env);
  assert.equal((await request('forged')).status,401);
  assert.equal((await request(alice,{Origin:'https://other.example'})).status,403);
  const reply=await request(alice);
  assert.equal(reply.headers.get('cache-control'),'private, no-store');
  const credentials=await reply.json();
  const second=await (await request(bob)).json();
  assert.notEqual(credentials.scope,second.scope);
  assert.notEqual(credentials.key,second.key);
  assert.deepEqual(credentials,await accountReportStorage(alice,secret));

  const address='ae-report-v1:'+credentials.scope;
  const iv=randomBytes(12);
  const key=await crypto.subtle.importKey('raw',Buffer.from(credentials.key,'base64url'),'AES-GCM',false,['encrypt']);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:Buffer.from(address)},key,
    Buffer.from(JSON.stringify([{id:'test',destination:'Synthetic private report A',sections:[{id:'webcams',items:[]}]}])));
  const encrypted=JSON.stringify({iv:iv.toString('base64'),data:Buffer.from(data).toString('base64')});
  const legacy=JSON.stringify([{id:'legacy',destination:'Synthetic unassigned legacy'}]);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage(devices['iPhone 13']);
    await page.addInitScript(({legacy,address,encrypted})=>{
      if(localStorage.getItem('fixture-initialized')) return;
      localStorage.setItem('fixture-initialized','yes');
      localStorage.setItem('ss135-reports',legacy);
      localStorage.setItem(address,encrypted);
    },{legacy,address,encrypted});
    let session=null;
    let next=alice;
    await page.route('**/*',async route=>{
      const {origin,pathname}=new URL(route.request().url());
      if(origin!==host) return route.abort();
      if(pathname==='/app/report-storage'){
        const response=await request(session??'');
        return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
      }
      if(pathname==='/app'&&route.request().method()==='HEAD') return route.fulfill({status:session?200:401});
      if(pathname==='/app') session=next;
      if(pathname==='/cdn-cgi/access/logout'){
        session=null;
        return route.fulfill({contentType:'text/html',body:"<script>location.replace('/')</script>"});
      }
      const name=({'/':'visitor.html','/app':'index.html'})[pathname]||pathname.slice(1);
      const type=({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'})[extname(name)];
      let body;
      try{body=readFileSync(join('staging/.visitor-assets',name));}catch{return route.fulfill({status:404});}
      if(type==='text/html') body=body.toString().replace('name="alpine-report-archive-key" content=""',
        "name=\"alpine-report-archive-key\" content='"+JSON.stringify(publicArchive)+"'");
      return route.fulfill({contentType:type,body});
    });
    const useAccount=async()=>{
      await page.locator('.nav-tab[data-tab=more]').click();
      await page.locator('.ae-account summary').click();
      await page.locator('#ae-visitor-session').click();
    };
    const showReports=async()=>{
      const authorized=page.waitForResponse(response=>response.url().endsWith('/app/report-storage')&&response.ok());
      await page.evaluate(()=>{
        const screen=document.querySelector('#screen');
        screen.innerHTML=window.ss135.page('de',false);
        window.ss135.mount(screen.querySelector('[data-ss135="report"]'),{lang:'de'});
      });
      await authorized;
    };
    await page.goto(host+'/');
    assert.equal(await page.evaluate(()=>window.alpineReportQuarantine),true);
    const pointer=JSON.parse(await page.evaluate(()=>localStorage.getItem('ss135-reports')));
    assert.equal(pointer.format,'AE-LEGACY-POINTER-1');
    const sealed=JSON.parse(await page.evaluate(address=>localStorage.getItem(address),pointer.address));
    assert.equal(sealed.format,'AE-LEGACY-SEALED-1');
    const privateArchive=await crypto.subtle.importKey('jwk',archive,{name:'RSA-OAEP',hash:'SHA-256'},false,['unwrapKey']);
    const archivedKey=await crypto.subtle.unwrapKey('raw',Buffer.from(sealed.wrapped,'base64'),privateArchive,
      {name:'RSA-OAEP'},'AES-GCM',false,['decrypt']);
    const recovered=await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(sealed.iv,'base64')},
      archivedKey,Buffer.from(sealed.data,'base64'));
    assert.equal(Buffer.from(recovered).toString(),legacy);
    assert.equal(await page.evaluate(()=>typeof window.ss135),'undefined');

    await useAccount();
    await page.waitForURL('**/app');
    await showReports();
    const ownReport=page.getByRole('button',{name:'Synthetic private report A'});
    await ownReport.waitFor();
    await ownReport.click();
    await page.locator('[data-ss135-save]').click();
    await page.locator('[data-ss135-storage-status]').getByText('Gespeicherte Berichte').waitFor();
    assert.doesNotMatch(await page.evaluate(address=>localStorage.getItem(address),address),/Synthetic private report/);
    await useAccount();
    await page.waitForURL(host+'/');
    assert.equal(await page.evaluate(()=>typeof window.ss135),'undefined');

    next=bob;
    await useAccount();
    await page.waitForURL('**/app');
    await showReports();
    assert.equal(await ownReport.count(),0);
    assert.equal(await page.getByText('Synthetic unassigned legacy').count(),0);
    await useAccount();
    await page.waitForURL(host+'/');
    next=alice;
    await useAccount();
    await page.waitForURL('**/app');
    await showReports();
    await ownReport.waitFor();
    assert.equal(JSON.parse(await page.evaluate(address=>localStorage.getItem(address),pointer.address)).wrapped,sealed.wrapped);
    await page.evaluate(()=>localStorage.setItem('ss135-reports','[]'));
    assert.equal(JSON.parse(await page.evaluate(address=>localStorage.getItem(address),pointer.address)).wrapped,sealed.wrapped);
  }finally{await browser.close();}
});

for(const [engine,browserType] of [['Chromium',chromium],['WebKit',webkit]]){
  test(engine+' protected travel and news use same-origin feeds and stack mobile dates',{
    skip:engine==='WebKit'&&!process.env.V139_WEBKIT
  },async()=>{
    const host='https://security.alpine-eye.com';
    const browser=await browserType.launch(engine==='Chromium'?{executablePath:process.env.CHROMIUM_PATH||undefined}:{});
    try{
      const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
      let geo=0,news=0,direct=0,published=0,geoMode='server-fallback',storageChecks=0;
      let releaseStorage,releaseOld;
      const storageWait=new Promise(resolve=>{releaseStorage=resolve;});
      const oldWait=new Promise(resolve=>{releaseOld=resolve;});
      await page.addInitScript(()=>{
        localStorage.setItem('ss-lang','de');
        localStorage.setItem('ss-city','Winterthur');
        localStorage.setItem('ss-country','CH');
      });
      await page.route('**/*',async route=>{
        const url=new URL(route.request().url());
        if(url.origin!==host){
          if(url.hostname==='raw.githubusercontent.com'&&url.pathname.endsWith('/main/news.json')){
            published++;
            assert.equal(route.request().headers().cookie,undefined);
            return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{
              version:1,fetched_at:new Date().toISOString(),countries:{CH:{}}
            }});
          }
          if(/open-meteo\.com|photon\.komoot|rss2json|allorigins/.test(url.hostname)){
            direct++;
            if(geoMode==='browser-fallback'&&url.hostname==='geocoding-api.open-meteo.com'){
              assert.equal(route.request().headers().cookie,undefined);
              return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{results:[{
                name:'London',country:'United Kingdom',country_code:'GB',latitude:51.5072,longitude:-0.1276
              }]}});
            }
          }
          return route.abort();
        }
        if(url.pathname==='/api/news-rss'){
          news++;
          if(url.searchParams.get('source')==='published') return route.fulfill({status:502,json:{error:'source_unavailable'}});
          if(url.searchParams.get('source')!=='rss2json') return route.fulfill({status:502});
          return route.fulfill({json:{status:'ok',items:[{
            title:'Polizei Winterthur warnt vor Betrug',link:'https://stadt.winterthur.ch/polizeimeldungen',
            source:'Stadt Winterthur',pubDate:new Date().toUTCString()
          }]}});
        }
        if(url.pathname==='/api/v139/places'){
          geo++;
          if(geoMode==='race'){
            if(url.searchParams.get('q')==='London'){
              await oldWait;
              return route.fulfill({status:503}).catch(()=>{});
            }
            assert.equal(url.searchParams.get('q'),'Paris');
            return route.fulfill({json:{results:[{name:null,country_code:'FR',latitude:1,longitude:2},{name:'Paris',country_code:'FR',latitude:48.8,longitude:2.3}]}});
          }
          assert.equal(url.searchParams.get('q'),'London');
          if(geoMode==='unauthorized')return route.fulfill({status:401});
          if(geoMode==='browser-fallback')return route.fulfill({status:502,json:{error:'source_unavailable'}});
          if(url.searchParams.get('provider')==='open-meteo') return route.fulfill({status:502});
          return route.fulfill({json:{features:[{properties:{name:'London',country:'United Kingdom',countrycode:'GB',type:'city'},geometry:{coordinates:[-0.1276,51.5072]}}]}});
        }
        if(url.pathname==='/app/report-storage'){
          storageChecks++;
          await storageWait;
          return route.fulfill({status:503});
        }
        if(url.pathname.startsWith('/api/')) return route.fulfill({status:404});
        const name=url.pathname==='/app'?'index.html':url.pathname.slice(1);
        const type=({'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.json':'application/json'})[extname(name)];
        try{return route.fulfill({contentType:type,body:readFileSync(join('staging/.visitor-assets',name))});}
        catch{return route.fulfill({status:404});}
      });
      await page.goto(host+'/app');
      assert.equal(await page.locator('#ae-travel-lookup-check').count(),0);
      await page.locator('#ss53-home-news').getByText('Polizei Winterthur warnt vor Betrug').waitFor();
      assert.ok(news>0);
      await page.locator('#ss53-home-news').getByText(/Aktualisiert:/).first().waitFor();
      assert.ok(published>0);
      await page.locator('.nav-tab[data-tab="more"]').click();
      await page.locator('.ss-more-tools [data-go="premium"]').click();
      await page.locator('.ss135-actions [data-go="travelreport"]').click();
      const report=page.locator('[data-ss135="report"]');
      await report.locator('[name="destination"]').fill('London');
      await report.locator('[name="origin"]').fill('Zürich');
      const date=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
      await report.locator('[name="start"]').fill(date(1));
      await report.locator('[name="end"]').fill(date(8));
      for(const width of [320,390,430]){
        await page.setViewportSize({width,height:844});
        const [arrival,departure,form]=await Promise.all([
          ...['start','end'].map(name=>report.locator('[name="'+name+'"]').boundingBox()),
          report.locator('form').boundingBox()
        ]);
        assert.ok(arrival.y+arrival.height<=departure.y);
        assert.ok(arrival.x+arrival.width<=width&&departure.x+departure.width<=width);
        assert.ok([arrival,departure].every(field=>field.x>=form.x-1&&field.x+field.width<=form.x+form.width+1));
        assert.equal(await report.locator('.ss135-fields').evaluate(fields=>fields.scrollWidth<=fields.clientWidth),true);
      }
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await report.locator('[data-ss135-places]').getByRole('button',{name:/London/}).waitFor();
      assert.equal(geo,2);
      assert.equal(direct,0);
      releaseStorage();
      await report.locator('[data-ss135-storage-status]').getByText(/derzeit nicht verfügbar/).waitFor();
      assert.doesNotMatch(await report.locator('[data-ss135-lookup="destination"] [data-ss135-lookup-status]').textContent(),/nicht verfügbar/);
      assert.ok(await report.locator('[data-ss135-places]').getByRole('button',{name:/London/}).isVisible());
      const storageRecheck=page.waitForResponse(response=>response.url().endsWith('/app/report-storage'));
      await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
      await storageRecheck;
      assert.ok(storageChecks>=2);
      assert.ok(await report.locator('[data-ss135-places]').getByRole('button',{name:/London/}).isVisible());
      geoMode='unauthorized';
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-lookup-status]').getByText(/Bitte erneut anmelden/).waitFor();
      assert.equal(direct,0);
      geoMode='browser-fallback';
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await report.locator('[data-ss135-places]').getByRole('button',{name:/London/}).waitFor();
      assert.equal(direct,1);
      geoMode='race';
      const old=page.waitForRequest(req=>req.url().includes('q=London'));
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await old;
      await report.locator('[name="destination"]').fill('Paris');
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await report.locator('[data-ss135-places]').getByRole('button',{name:'Paris'}).waitFor();
      releaseOld();
      assert.equal(await report.locator('[data-ss135-places] button').count(),1);
      assert.doesNotMatch(await report.locator('[data-ss135-lookup="destination"] [data-ss135-lookup-status]').textContent(),/nicht verfügbar/);
    }finally{await browser.close();}
  });
}

test('returning V139 tabs load a new build without clearing storage or reloading an edited form',async()=>{
  const host='https://security.alpine-eye.com';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage(devices['iPhone 13']);
    const files='staging/.visitor-assets';
    const html=readFileSync(join(files,'index.html'),'utf8');
    const original=JSON.parse(readFileSync(join(files,'v135-config.json'),'utf8')).build;
    const next=original==='a'.repeat(24)?'b'.repeat(24):'a'.repeat(24);
    let remote=original,navigations=0,checks=0;
    await page.route('**/*',route=>{
      const {origin,pathname}=new URL(route.request().url());
      if(origin!==host) return route.abort();
      if(pathname==='/app'){
        navigations++;
        return route.fulfill({contentType:'text/html',body:html.replaceAll(original,remote)});
      }
      if(pathname==='/v135-config.json'){
        checks++;
        return route.fulfill({json:{api:'/api/v135',build:remote}});
      }
      if(pathname==='/app/report-storage'){
        return route.fulfill({json:{scope:'a'.repeat(43),key:'b'.repeat(43)}});
      }
      const types={'.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.json':'application/json'};
      try{return route.fulfill({contentType:types[extname(pathname)],body:readFileSync(join(files,pathname.slice(1)))});}
      catch{return route.fulfill({status:404});}
    });
    await page.goto(host+'/app');
    await page.evaluate(()=>localStorage.setItem('update-fixture-saved','keep'));
    remote=next;
    const reload=page.waitForNavigation();
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await reload;
    assert.equal(navigations,2);
    assert.ok(checks>=1);
    assert.equal(await page.locator('meta[name="alpine-eye-build"]').getAttribute('content'),next);
    assert.equal(await page.evaluate(()=>localStorage.getItem('update-fixture-saved')),'keep');
    assert.ok(await page.locator('script[src*="v135.js?v='+next+'"]').count());
    assert.ok(await page.locator('link[href*="v135.css?v='+next+'"]').count());

    await page.evaluate(()=>{
      document.querySelector('#screen').insertAdjacentHTML('beforeend','<form id="draft-fixture"><input></form>');
      const input=document.querySelector('#draft-fixture input');
      input.value='in progress';
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    remote=original;
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    assert.equal(await page.locator('#draft-fixture input').inputValue(),'in progress');
    assert.equal(navigations,2);
  }finally{await browser.close();}
});

test('iPhone Zürich–London report uses independent lookups, official sources and encrypted storage',async()=>{
  const {stagingWorker}=await import('../staging/worker.mjs');
  const origin='https://security.alpine-eye.com';
  const today=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
  let warningsMode='available';
  const worker=stagingWorker(async (url,options)=>{
    assert.equal(options.headers.Cookie,undefined);
    assert.equal(options.headers['Cf-Access-Jwt-Assertion'],undefined);
    if(url.hostname==='weather.metoffice.gov.uk'){
      assert.equal(url.pathname,'/public/data/PWSCache/WarningsRSS/Region/se');
      if(warningsMode==='failed') return new Response(null,{status:503});
      const alert=warningsMode==='available'?`<item><title>Fixture weather warning</title>
        <link>https://weather.metoffice.gov.uk/warnings-and-advice/uk-warnings#fixture</link>
        <pubDate>${new Date().toUTCString()}</pubDate></item>`:'';
      return new Response('<rss version="2.0"><channel><title>London &amp; South East England</title>'+alert+'</channel></rss>',
        {headers:{'Content-Type':'application/atom+xml'}});
    }
    if(process.env.V139_REAL_PROVIDER_FIXTURE) return fetch(url,options);
    const fixtures={London:{name:'London',country:'United Kingdom',country_code:'GB',latitude:51.5072,longitude:-0.1276},
      Paris:{name:'Paris',country:'France',country_code:'FR',latitude:48.857,longitude:2.352},
      Zürich:{name:'Zürich',country:'Switzerland',country_code:'CH',latitude:47.38,longitude:8.54}};
    const result=fixtures[url.searchParams.get('name')];
    return Response.json({results:[result]});
  });
  const env={ALPINE_PUBLIC_BROWSE:'true',INTELLIGENCE:{async fetch(req){
    return new Response(null,{status:req.headers.get('X-V135-Access-Assertion')==='browser-fixture'?204:401});
  }}};
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage(devices['iPhone 13']);
    await page.addInitScript(()=>{
      Object.defineProperty(AbortSignal,'timeout',{value:undefined,configurable:true});
      localStorage.setItem('ss-lang','de');
    });
    const scope='a'.repeat(43),key=Buffer.alloc(32,7).toString('base64url');
    let reportCalls=0,denyAI=false,weatherCalls=0;
    const requests=[];
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin)return route.abort();
      if(url.pathname==='/api/v139/places'||url.searchParams.get('source')==='met-office-london'){
        if(url.pathname==='/api/v139/places')requests.push([route.request().method(),url.searchParams.get('q'),url.searchParams.get('lang')]);
        const result=await worker.fetch(new Request(url,{
          method:route.request().method(),headers:{'Cf-Access-Jwt-Assertion':'browser-fixture'}
        }),env);
        return route.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:await result.text()});
      }
      if(url.pathname==='/app/report-storage')return route.fulfill({json:{scope,key}});
      if(url.pathname==='/api/v135/weather'){
        weatherCalls++;
        assert.equal(route.request().postDataJSON().start,today(1));
        return route.fulfill({json:{checked:new Date().toISOString(),days:[
          {date:today(1),min:5,max:12,rain:1.5},{date:today(15),min:5,max:12,rain:2}
        ]}});
      }
      if(url.pathname==='/api/v135/report'){
        reportCalls++;
        const submitted=route.request().postDataJSON();
        assert.equal(route.request().method(),'POST');
        assert.equal(submitted.ai,true);
        assert.match(submitted.city,/London/i);
        if(denyAI)return route.fulfill({status:403,json:{error:'premium_required'}});
        return route.fulfill({json:{text:'Fixture London advice',created:new Date().toISOString()}});
      }
      if(url.pathname.startsWith('/api/'))return route.fulfill({status:404});
      const asset=url.pathname==='/app'?'index.html':url.pathname.slice(1);
      const contentType=({'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(asset)];
      try{return route.fulfill({contentType,body:readFileSync(join('staging/.visitor-assets',asset))});}
      catch{return route.fulfill({status:404});}
    });
    const checkUrl=origin+'/app#travelreport-check';
    const form=page.locator('[data-ss135="report"]');
    const choosePlaces=async()=>{
      await page.locator('[data-ss135-origin-places]').getByRole('button',{name:/Zürich|Zurich/i}).first().click();
      await page.locator('[data-ss135-places]').getByRole('button',{name:/London/i}).first().click();
    };
    await page.goto(checkUrl);
    await choosePlaces();
    const trace=(await page.locator('#ae-travel-lookup-check').textContent()).trim().split('\n').map(line=>JSON.parse(line));
    assert.equal(trace[0].timeoutApi,false);
    assert.ok(trace.some(row=>row.stage==='response'&&row.status===200));
    assert.deepEqual(new Set(trace.filter(row=>row.stage==='place_rendered'&&row.displayed>0).map(row=>row.field)),
      new Set(['origin','destination']));
    assert.ok(requests.every(row=>row[0]==='GET'&&['London','Zürich'].includes(row[1])&&row[2]==='de'));
    await form.locator('[name=start]').fill(today(1));
    await form.locator('[name=end]').fill(today(10));
    await form.locator('[type=submit]').click();
    const generated=page.locator('.ss135-report');
    const section=name=>generated.locator('[data-ss135-section="'+name+'"]');
    await generated.getByText(/Zürich|Zurich/).first().waitFor();
    assert.equal(reportCalls,0);
    assert.equal(weatherCalls,1);
    assert.match(await section('weather').innerText(),/5–12 °C · 1.5 mm/);
    assert.match(await section('weather').innerText(),/Prognose nur für die aufgeführten Tage/);
    assert.doesNotMatch(await section('weather').innerText(),new RegExp(today(15)));
    assert.match(await section('warnings').innerText(),/Fixture weather warning/);
    assert.match(await section('fares').innerText(),/£70–£120/);
    assert.match(await section('hospitals').innerText(),/St Thomas/);
    assert.match(await section('culture').innerText(),/Rolltreppe/);
    assert.match(await section('culture').innerText(),/Trinkgeld ist freiwillig/);
    assert.equal(await section('culture').locator('a[href^="https://www.visitlondon.com/"]').count(),2);
    assert.equal((await section('emergency').innerText()).match(/999/g)?.length,1);
    assert.match(await section('emergency').innerText(),/Polizei.*Feuerwehr.*Rettungsdienst/);
    assert.equal(await generated.evaluate(node=>node.scrollWidth===node.clientWidth),true);

    await page.locator('[data-ss135-save]').click();
    await page.locator('[data-ss135-saved] button').filter({hasText:/London/i}).waitFor();
    await form.locator('[name=ai]').check();
    await form.locator('[type=submit]').click();
    await page.locator('.ss135-report').getByText('Fixture London advice').waitFor();
    assert.equal(reportCalls,1);
    await page.locator('[data-ss135-save]').click();
    await page.waitForFunction(()=>document.querySelectorAll('[data-ss135-saved] button').length===4);
    denyAI=true;
    warningsMode='failed';
    await form.locator('[name=start]').fill(today(30));
    await form.locator('[name=end]').fill(today(35));
    await form.locator('[type=submit]').click();
    await generated.getByText(/serverseitige PREMIUM-Berechtigung/).waitFor();
    assert.match(await section('weather').innerText(),/keine Prognosetage/);
    assert.match(await section('warnings').innerText(),/nicht bestätigt/);
    assert.equal(weatherCalls,2);
    assert.match(await page.locator('.ss135-report h2').textContent(),/London/i);
    assert.equal(reportCalls,2);
    const address='ae-report-v1:'+scope;
    const stored=await page.evaluate(address=>localStorage.getItem(address),address);
    assert.doesNotMatch(stored,/London|Zürich/);
    const sealed=JSON.parse(stored);
    const aes=await crypto.subtle.importKey('raw',Buffer.from(key,'base64url'),'AES-GCM',false,['decrypt']);
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(sealed.iv,'base64'),additionalData:Buffer.from(address)},aes,
      Buffer.from(sealed.data,'base64'));
    const reports=JSON.parse(Buffer.from(plain).toString());
    assert.equal(reports.length,2);
    assert.ok(reports.every(report=>/London/i.test(report.destination)&&/Zürich|Zurich/i.test(report.origin)));
    await page.reload();
    const saved=page.locator('[data-ss135-saved] button').filter({hasText:/London/i});
    await saved.first().click();
    await page.locator('.ss135-report').getByText('Fixture London advice').waitFor();
    await saved.last().click();
    assert.equal(await page.locator('.ss135-report').getByText('Fixture London advice').count(),0);
    assert.match(await section('culture').innerText(),/Trinkgeld ist freiwillig/);
    await page.locator('[data-ss135-places] button').first().waitFor();

    await page.evaluate(()=>{
      document.createDocumentFragment=()=>{throw Error('Synthetic result-render exception');};
    });
    await page.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
    await page.locator('#ae-travel-lookup-check').getByText(/Synthetic result-render exception/).waitFor();
    const diagnostic=await page.locator('#ae-travel-lookup-check').textContent();
    const failure=diagnostic.trim().split('\n').map(line=>JSON.parse(line)).find(row=>row.stage==='place_lookup_destination'&&row.stack);
    assert.match(failure.stack,/Synthetic result-render exception/);
    assert.match(failure.stack,/v135\.js/);

    await page.reload();
    await page.locator('[data-ss135-origin-places]').getByRole('button',{name:/Zürich|Zurich/i}).first().click();
    await form.locator('[name="destination"]').fill('Paris');
    await form.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
    await form.locator('[data-ss135-places]').getByRole('button',{name:/Paris.*France|Paris.*Frankreich/i}).first().click();
    await form.locator('[name=start]').fill(today(30));
    await form.locator('[name=end]').fill(today(35));
    await form.locator('[type=submit]').click();
    await section('culture').getByText(/Service in der Restaurantrechnung inbegriffen/).waitFor();
    assert.equal(await section('culture').locator('a[href="https://travel.gc.ca/destinations/france"]').count(),1);
    assert.equal(reportCalls,2);
  }finally{await browser.close();}
});

for(const [engine,browserType] of [['Chromium',chromium],['WebKit',webkit]]){
test(engine+' visitor news shows worldwide and compact country coverage, with honest refresh and saved fallback',{
  skip:engine==='WebKit'&&!process.env.V139_WEBKIT
},async()=>{
  const host='https://security.alpine-eye.com';
  const browser=await browserType.launch(engine==='Chromium'?{executablePath:process.env.CHROMIUM_PATH||undefined}:{});
  try{
    const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:740}});
    const fetched=new Date(Date.now()-60000).toISOString();
    const countries={};
    const fixtures={
      CH:['Polizeiwarnung in Winterthur in der Schweiz nach Brand','Hochwasserwarnung in der Schweiz','Schweiz: Sperrung nach Unfall','Leichtes Erdbeben Magnitude 1,8 in der Schweiz'],
      PT:['Portugal: Landesweite Sturmwarnung und erhebliche Gefahren durch Niederschläge','Algarve: Unwetterwarnung für Portugal','Faro in Portugal: Evakuierung nach ausgedehntem Gebäudebrand','Kanada: Unfall in Faro','Erdbeben M 0,8 in Faro in Portugal ohne Schäden'],
      ZM:['Sambia: Sturmwarnung für das Land','Lusaka Province in Sambia: Hochwasserwarnung','Lusaka in Sambia: Evakuierung nach einem Brand','Erdbeben M 0.9 in Lusaka in Sambia','Lusaka: Strassensperrung in einem anderen Land'],
      JP:['Japan: Sturmwarnung für das Land','Tokyo Metropolis in Japan: Hochwasserwarnung','Tokyo in Japan: Polizeiwarnung nach Brand']
    };
    for(const [code,titles] of Object.entries(fixtures)){
      const items=titles.map((title,i)=>({title,published:fetched,source:'Fixture',url:'https://public.example/'+code+'-'+i,
        ...(code==='CH'&&i===0&&{source_url:'https://public.example/'}),lang:'de'}));
      countries[code]={languages:{de:{fetched_at:fetched,status:'ok',items}}};
    }
    const payload={version:1,fetched_at:fetched,countries,
      global:{status:'ok',fetched_at:fetched,items:[{title:'M 6.2 – Fixture earthquake',source:'USGS',lang:'en',
        published:fetched,url:'https://earthquake.usgs.gov/earthquakes/eventpage/test/executive'}]}};
    let requests=0,failure=false,staticPreview=false;
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin!==host)return route.abort();
      if(url.pathname==='/news.json'){
        requests++;
        return route.fulfill({json:payload,headers:staticPreview?{}:{'X-Alpine-News-Snapshot':failure?'saved':'verified'}});
      }
      assert.notEqual(url.pathname,'/api/news-rss');
      const name=url.pathname==='/'?'visitor.html':url.pathname.slice(1);
      const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
      try{return route.fulfill({contentType:types[extname(name)]||'application/octet-stream',body:readFileSync(join('staging/.visitor-assets',name))});}
      catch{return route.fulfill({status:404});}
    });
    await page.goto(host+'/');
    const choosePlace=async(code,city)=>{
      await page.locator('#travel-country').selectOption(code);
      const select=page.locator('#travel-region');
      if(await select.count()){
        const value=await select.locator('option').evaluateAll((opts,name)=>opts.find(o=>o.value===name)?.value||'__custom',city);
        await select.selectOption(value);
        if(value!=='__custom')return;
      }
      const input=page.locator('#travel-city');
      await input.fill(city);
      await input.dispatchEvent('change');
    };
    await page.locator('[data-tab="travel"]').click();
    await choosePlace('CH','Winterthur');
    await page.locator('[data-tab="home"]').click();
    const home=page.locator('#ss53-home-news');
    await home.getByRole('link',{name:/Fixture earthquake/}).waitFor();
    assert.equal(await home.locator('.ss75-alert').count(),2);
    const frames=await page.locator('.ss53-daily, #ss53-home-news .ss75-alert').evaluateAll(nodes=>
      nodes.map(el=>{const css=getComputedStyle(el);return [css.borderTopWidth,css.boxShadow];}));
    assert.deepEqual(frames,[['0px','none'],['0px','none'],['0px','none']]);
    await home.getByText(/Feed geprüft/).waitFor();
    const sizes=[[390,660],[320,636]];
    const assertFirstScreen=async(selectors,view)=>{
      for(const [width,height] of (view==='home'?[[390,844],[390,740],...sizes]:sizes)){
        await page.setViewportSize({width,height});
        const directory=process.env.ALPINE_SCREENSHOTS_DIR;
        if(directory){
          mkdirSync(directory,{recursive:true});
          await page.screenshot({path:join(directory,engine.toLowerCase()+'-'+view+'-'+width+'x'+height+'.png')});
        }
        const bottom=(await page.locator('.bottom-nav').boundingBox()).y;
        if(view==='home'){
          const tiles=await page.locator('.quickgrid .quick-card').evaluateAll(nodes=>nodes.map(el=>{
            const box=el.getBoundingClientRect();
            return [box.x,box.y,getComputedStyle(el.querySelector('small')).position];
          }));
          assert.equal(tiles.length,8);
          assert.equal(new Set(tiles.map(([x])=>x)).size,2);
          assert.equal(new Set(tiles.map(([,y])=>y)).size,4);
          assert.ok(tiles.every(([, ,position])=>position!=='absolute'));
          if(height<844){
            await page.locator('.ae-home-partner').scrollIntoViewIfNeeded();
            const ad=await page.locator('.ae-home-partner').boundingBox();
            assert.ok(ad&&ad.y+ad.height<=bottom+1);
            await page.locator('#screen').evaluate(el=>{el.scrollTop=0;});
            continue;
          }
        }
        for(const selector of selectors){
          const box=await page.locator(selector).boundingBox();
          assert.ok(box&&box.y+box.height<=bottom+1,view+' '+selector+' overflows at '+width+'×'+height+': '+JSON.stringify({box,bottom}));
        }
        assert.equal(await page.locator('#screen').evaluate(el=>el.scrollTop),0);

      }
    };
    await assertFirstScreen(['.hero','.ae-home-numbers','.quickgrid','.ss53-daily','#ss88-tip','.ss50-home-details','.ae-home-partner'],'home');
    for(const number of ['112','117','118','144']) assert.match(await page.locator('.ae-home-numbers').innerText(),new RegExp(number));
    assert.equal(await home.locator('.ss75-alert b').first().evaluate(node=>getComputedStyle(node).webkitLineClamp),'2');
    failure=true;
    const before=requests;
    await home.locator('#load-news').click();
    await home.getByText(/Aktualisierung fehlgeschlagen/).waitFor();
    assert.ok(requests>before);
    assert.match(await home.innerText(),/Datenstand/);
    staticPreview=true;
    await home.locator('#load-news').click();
    await home.locator('.ae-news-status').getByText(/Gespeichert · Datenstand/).waitFor();
    assert.match(await page.locator('#ss88-tip h2').textContent(),/Dein Sicherheitstipp/);
    staticPreview=false;

    await page.locator('[data-tab="travel"]').click();
    const news=page.locator('#newsMount');
    await news.locator('.ss75-alert').last().waitFor();
    assert.equal(await news.locator('.ss75-alert').count(),3);
    assert.equal(await news.getByText(/Leichtes Erdbeben/).count(),0);
    assert.equal(await news.locator('.ss75-alert b').first().evaluate(node=>getComputedStyle(node).webkitLineClamp),'2');
    await assertFirstScreen(['.ss-travel-dashboard','#riskMount','.travel-mini-sos','[data-ss81-briefing]',
      '#newsMount','.ae-travel-source','.ss-travel-footer'],'travel');
    assert.ok(await page.locator('.travel-mini-cell strong').first().evaluate(node=>parseFloat(getComputedStyle(node).fontSize))>=17);
    const briefing=page.locator('.ae-travel-briefing');
    await briefing.locator('summary').click();
    assert.equal(await briefing.evaluate(el=>el.open),true);
    await briefing.locator('h3').waitFor();
    assert.match(await briefing.locator('h3').textContent(),/Winterthur/);
    assert.equal(await briefing.getByRole('heading',{name:'Am gewählten Ort'}).count(),1);
    assert.equal(await briefing.getByRole('heading',{name:'In der Region'}).count(),1);
    assert.equal(await briefing.getByRole('heading',{name:'Amtliche Reisehinweise'}).count(),1);
    assert.ok(await briefing.locator('time[datetime]').count());
    await briefing.locator('[data-ae-briefing-close]').click();
    assert.equal(await briefing.evaluate(el=>el.open),false);
    assert.equal(await briefing.locator('summary').evaluate(el=>el===document.activeElement),true);
    await page.locator('.ae-travel-gps').click();
    const consent=page.locator('#ss-gps-consent');
    await consent.locator('[data-gps-cancel]').click();
    await consent.waitFor({state:'detached'});

    assert.equal(await news.getByRole('link',{name:/Originalquelle/}).getAttribute('href'),'https://public.example/');
    for(const [code,city] of [['PT','Faro'],['ZM','Lusaka'],['JP','Tokyo']]){
      await choosePlace(code,city);
      await news.getByText(new RegExp(city,'i')).first().waitFor();
      const displayed=await news.locator('[data-news-scope]').evaluateAll(nodes=>nodes.map(node=>node.dataset.newsScope));
      assert.deepEqual(displayed,['national','regional','local'],city);
      assert.equal(await news.getByText(/anderem Land|Erdbeben M 0[.,][89]|Kanada: Unfall/).count(),0);
      await assertFirstScreen(['.ss-travel-dashboard','#riskMount','.travel-mini-sos','[data-ss81-briefing]',
        '#newsMount','.ss-travel-footer'],'travel-'+code.toLowerCase());
    }
    if(engine==='Chromium'){
      await page.locator('.ae-travel-gps').click();
      await consent.locator('[data-gps-allow]').click();
      await page.getByText(/Standortzugriff verweigert/).first().waitFor();
      await page.context().grantPermissions(['geolocation'],{origin:host});
      await page.context().setGeolocation({latitude:47.05,longitude:8.3,accuracy:100});
      await page.route('https://api.bigdatacloud.net/data/reverse-geocode-client?**',route=>
        route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{countryCode:'CH',city:'Luzern'}}));
      await page.locator('.ae-travel-gps').click();
      await consent.locator('[data-gps-allow]').click();
      await page.locator('[data-ss-location-apply]').click();
      await briefing.locator('summary').click();
      assert.match(await briefing.locator('h3').textContent(),/Luzern/);
      await briefing.locator('[data-ae-briefing-close]').click();
    }
  }finally{await browser.close();}
});
}
