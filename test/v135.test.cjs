const assert = require('node:assert/strict');
const { readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { test, before, after } = require('node:test');
const { chromium, devices } = require('playwright');

const root = path.join(__dirname,'..');
const origin = 'https://app.smart-security.workers.dev';
const cameraApi = 'https://liveview.smart-security.workers.dev';
let browser;
before(async()=>{ browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined}); });
after(async()=>browser?.close());

for (const [lang,heading,missing] of [
  ['de','Offizielle Reisehinweise','Keine bestätigten Daten'],
  ['en','Official travel advice','No verified data'],
  ['fr','Conseils officiels aux voyageurs','Aucune donnée vérifiée'],
  ['it','Avvisi ufficiali di viaggio','Nessun dato verificato']
]) {
  test('Premium, travel report and alerts in ' + lang, async () => {
    const layouts = { de:devices['iPhone 13'], en:{viewport:{width:1440,height:900}}, fr:devices['Pixel 7'], it:devices['iPad Mini'] };
    const context=await browser.newContext(layouts[lang]);
    try {
      const page=await context.newPage();
      const place={name:'Winterthur',country:'Switzerland',country_code:'CH',latitude:47.5,longitude:8.73};
      const webcam={id:1697040115,provider:'windy',providerName:'Windy',title:'Roter Turm',
        status:'active',images:{current:{preview:'https://imgproxy.windy.com/test-only?token=fixture'}},lastUpdatedOn:new Date().toISOString(),urls:{detail:'https://windy.com/webcams/1697040115'}};
      const start=new Date(Date.now()+86400000).toISOString().slice(0,10);
      const end=new Date(Date.now()+8*86400000).toISOString().slice(0,10);
      const calls=[];
      const errors=[];
      let targets=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.addInitScript(locale=>{
        if(locale==='de')Object.defineProperty(AbortSignal,'timeout',{value:undefined,configurable:true});
        localStorage.setItem('ss-lang',locale);
        window.print=()=>{
          window.printedReport=document.body.classList.contains('ss135-print');
          window.dispatchEvent(new Event('afterprint'));
        };
        Object.defineProperty(navigator,'share',{value:async data=>{window.sharedReport=data.text;}});
      },lang);
      await page.route('**/*',async route=>{
        const url=new URL(route.request().url());
        if(url.origin===origin){
          if(url.pathname==='/') return route.fulfill({contentType:'text/html',body:readFileSync(path.join(root,'index.html'))});
          if(url.pathname==='/icons/ALPINE_EYE_Master.svg') return route.fulfill({
            contentType:'image/svg+xml',body:readFileSync(path.join(root,'icons/ALPINE_EYE_Master.svg'))
          });
          if(url.pathname==='/v135.js') return route.fulfill({contentType:'application/javascript',body:readFileSync(path.join(root,'v135.js'))});
          if(url.pathname==='/v135.css') return route.fulfill({contentType:'text/css',body:readFileSync(path.join(root,'v135.css'))});
          if(url.pathname==='/v135-config.json') return route.fulfill({json:{api:'/api/v135'}});
          if(url.pathname==='/multi-advisories.json') return route.fulfill({json:{sources:{CA:{countries:{CH:{
            level:1,updated:new Date().toISOString(),url:'https://travel.gc.ca/travelling/advisories'
          }}}}}});
          if(url.pathname==='/api/v135/report') {
            calls.push(route.request().postDataJSON());
            if (lang==='de') {
              if (calls.length===1) return route.fulfill({status:503,json:{error:'report_retry'}});
              if (calls.length===2) return route.fulfill({status:202,headers:{'Retry-After':'1'},json:{error:'report_pending'}});
              await new Promise(resolve=>setTimeout(resolve,12500));
            }
            return route.fulfill({json:{text:'Test recommendation',created:new Date().toISOString()}});
          }
          if(url.pathname==='/api/v135/weather') return route.fulfill({status:503,json:{error:'not_ready'}});
          if(url.pathname==='/api/v135/alerts' && route.request().method()==='POST') {
            targets=[{id:'fixture-id',...route.request().postDataJSON()}];
            return route.fulfill({status:201,json:{ok:true}});
          }
          if(url.pathname==='/api/v135/alerts/fixture-id' && route.request().method()==='DELETE') {
            targets=[];
            return route.fulfill({json:{deleted:true}});
          }
          if(url.pathname==='/api/v135/alerts') return route.fulfill({json:{targets,events:[],pushKey:null}});
          if(url.pathname.endsWith('.json')) return route.fulfill({json:{}});
        }
        if(url.hostname==='imgproxy.windy.com') return route.fulfill({contentType:'image/svg+xml',
          body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"/>'});
        if(url.hostname==='geocoding-api.open-meteo.com') return route.fulfill({json:{results:[url.searchParams.get('name')==='Zürich'?{...place,name:'Zürich'}:place]}});
        if(url.origin===cameraApi && url.pathname==='/providers') return route.fulfill({json:{providers:[]}});
        if(url.origin===cameraApi && url.pathname==='/cameras') return route.fulfill({json:{webcams:[webcam],nextOffset:null}});
        return route.abort();
      });

      await page.goto(origin+'/');
      assert.match(await page.title(), /ALPINE EYE SECURITY/);
      assert.match(await page.locator('[data-ae-header] .brand-title').textContent(),/ALPINE EYE/);
      const logo=await page.locator('[data-ae-header] img.ae-monogram').evaluate(async image=>{
        await image.decode();
        const box=image.getBoundingClientRect();
        return {ratio:box.width/box.height, source:image.getAttribute('src'), font:getComputedStyle(image).fontFamily};
      });
      assert.equal(logo.source,'./icons/ALPINE_EYE_Master.svg');
      assert.ok(Math.abs(logo.ratio-154.11902/56.59015)<0.01);
      assert.match(logo.font,/Avenir Next/);
      const product=await page.locator('[data-ae-header] .ae-security-word').evaluate(node=>{
        const style=getComputedStyle(node);
        const brand=getComputedStyle(node.parentElement);
        return {label:node.textContent,color:style.color,weight:style.fontWeight,
          border:style.borderInlineStartWidth,borderColor:style.borderInlineStartColor,
          smaller:parseFloat(style.fontSize)<parseFloat(brand.fontSize),
          tracking:parseFloat(style.letterSpacing)>0,
          eyeColor:getComputedStyle(node.parentElement.firstElementChild).color};
      });
      assert.deepEqual(product,{label:'SECURITY',color:'rgb(255, 255, 255)',weight:'400',
        border:'1px',borderColor:'rgba(214, 186, 128, 0.72)',smaller:true,tracking:true,
        eyeColor:'rgb(214, 186, 128)'});
      const originalViewport=page.viewportSize();
      for (const width of [320,390]) {
        await page.setViewportSize({width,height:844});
        const home=page.locator('#screen.ss-home-screen');
        const style=await home.evaluate(node=>{
          const weight=selector=>getComputedStyle(node.querySelector(selector)).fontWeight;
          const actions=[...node.querySelectorAll('[data-ae-actions] button')];
          const boxes=actions.map(button=>button.getBoundingClientRect());
          return {
            heading:weight('.hero h1'),text:weight('.hero p'),
            buttons:actions.map(button=>getComputedStyle(button).fontWeight),
            actionFits:boxes.every(box=>box.top===boxes[0].top && box.right<=window.innerWidth),
            overflow:node.scrollWidth>node.clientWidth
          };
        });
        assert.deepEqual(style,{heading:'600',text:'400',buttons:['500','500','500'],actionFits:true,overflow:false});
      }
      await page.setViewportSize(originalViewport);
      await page.locator('[data-ae-actions] [data-go="emergency"]').click();
      const number=page.locator('.ss-sos-number').first();
      assert.equal(await number.evaluate(node=>getComputedStyle(node).fontWeight),'700');
      await page.locator('.nav-tab[data-tab="home"]').click();
      const hero = page.locator('[data-ae-actions]');
      const heroActions = await hero.locator('button').evaluateAll(buttons=>buttons.map(button=>{
        const box=button.getBoundingClientRect();
        return {go:button.dataset.go,top:box.top,left:box.left,right:box.right};
      }));
      assert.deepEqual(heroActions.map(action=>action.go),['emergency','ai','liveview']);
      assert.equal(new Set(heroActions.map(action=>action.top)).size,1);
      assert.ok(heroActions[0].right<=heroActions[1].left && heroActions[1].right<=heroActions[2].left);
      assert.ok(heroActions[2].right<=page.viewportSize().width);
      assert.equal(await page.locator('[data-ae-header]').evaluate(header=>header.scrollWidth-header.clientWidth),0);
      assert.equal(await page.locator('.quickgrid .quick-card').count(),8);
      await hero.getByRole('button',{name:'AE INTELLIGENCE'}).click();
      await page.locator('.ss81-form').waitFor({state:'attached'});
      await page.locator('#screen .back[data-go="home"]').click();
      await hero.waitFor();
      await page.locator('.nav-tab[data-tab="more"]').click();
      assert.equal(await page.locator('.ss-more-tools').evaluate(grid=>getComputedStyle(grid).gridTemplateColumns.split(' ').length),2);
      const partners=page.locator('[data-ae-partners]');
      assert.equal(await partners.count(),0);
      await page.locator('.ss-more-tools [data-go="premium"]').click();
      assert.equal(await page.locator('#screen h1').textContent(),'AE PREMIUM');
      const plan=page.locator('.ss135-comparison');
      assert.equal(await plan.locator('thead th').nth(1).textContent(),'FREE');
      assert.equal(await plan.locator('thead th').nth(2).textContent(),'PREMIUM');
      assert.doesNotMatch(await page.locator('#screen').innerText(), /CHF|Bronze|Silber|Silver|Argent|Argento|Gold|Oro/);
      await page.locator('.ss135-actions [data-go="travelreport"]').click();

      const report=page.locator('[data-ss135="report"]');
      await report.locator('[name="destination"]').fill('Winterthur');
      await report.locator('[name="origin"]').fill('Zürich');
      await report.locator('[name="start"]').fill(start);
      await report.locator('[name="end"]').fill(end);
      await report.locator('[name="stay"]').fill('PRIVATE FIXTURE');
      await report.locator('[name="profile"]').selectOption('family');
      await report.locator('[name="ai"]').check();
      await report.locator('[data-ss135-lookup="origin"] [data-ss135-find]').click();
      await report.locator('[data-ss135-origin-places] button').click();
      await report.locator('[data-ss135-lookup="destination"] [data-ss135-find]').click();
      await report.locator('[data-ss135-places] button').click();
      await report.locator('[type="submit"]').click();
      const generated=page.locator('.ss135-report');
      await generated.waitFor();
      assert.match(await generated.textContent(),new RegExp(heading));
      assert.match(await generated.textContent(),new RegExp(missing));
      await generated.getByText('Test recommendation').waitFor();
      assert.match(await generated.textContent(),/112/);
      assert.equal(await generated.locator('img.ss135-preview').count(),1);
      assert.equal(calls.length,lang==='de'?3:1);
      assert.ok(calls.every(body=>JSON.stringify(body)===JSON.stringify(calls[0])));
      assert.equal(calls[0].lang,lang);
      assert.equal(calls[0].ai,true);
      assert.equal(calls[0].profile,'family');
      assert.ok(!JSON.stringify(calls).includes('PRIVATE FIXTURE'));
      for(const id of ['official','hospitals']){
        assert.equal(await generated.locator('[data-ss135-section="'+id+'"] a[href="https://travel.gc.ca/travelling/advisories"]').count(),1);
      }
      assert.equal(await generated.locator('[data-ss135-section="culture"] a[href="https://travel.gc.ca/destinations/switzerland"]').count(),1);
      await generated.locator('[data-ss135-share]').click();
      assert.match(await page.evaluate(()=>window.sharedReport),/Winterthur/);
      await generated.locator('[data-ss135-print]').click();
      assert.ok(await page.evaluate(()=>window.printedReport));
      if (lang === 'en' || process.env.ALPINE_PDF_DIR) {
        await page.evaluate(()=>document.body.classList.add('ss135-print'));
        const pdf=await page.pdf({format:'A4',printBackground:true});
        assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
        assert.ok(pdf.length>5000);
        if (process.env.ALPINE_PDF_DIR) writeFileSync(path.join(process.env.ALPINE_PDF_DIR,'travel-report-fixture-'+lang+'.pdf'),pdf);
        await page.evaluate(()=>document.body.classList.remove('ss135-print'));
      }
      await generated.locator('[data-ss135-save]').click();
      assert.ok(!(await page.evaluate(()=>localStorage.getItem('ss135-reports'))).includes('token=fixture'));
      const saved=report.locator('[data-ss135-saved] button').first();
      assert.match(await saved.textContent(),/Winterthur/);
      await generated.locator('[data-ss135-camera]').click();
      await page.locator('.ss131-camera').filter({hasText:'Roter Turm'}).waitFor();
      const favorite=page.locator('[data-ss135-favorite]');
      await favorite.click();
      assert.equal(await favorite.getAttribute('aria-pressed'),'true');
      await page.locator('.ss132-details').last().locator('summary').click();
      assert.ok(await page.locator('.ss132-details a[href*="1697040115"]').isVisible());
      await page.locator('.back[data-go="travelreport"]').click();
      await generated.waitFor();
      await report.locator('[data-ss135-saved] button').last().click();
      await report.locator('[data-ss135-saved] button').last().waitFor({state:'hidden'});
      assert.equal(await report.locator('[data-ss135-saved] button').count(),0);

      await page.locator('.back[data-go="more"]').click();
      await page.locator('.ss-more-tools [data-go="smartalert"]').click();
      const alert=page.locator('[data-ss135="alert"]');
      await alert.locator('[name="destination"]').fill('Winterthur');
      await alert.locator('[name="start"]').fill(start);
      await alert.locator('[name="end"]').fill(end);
      await alert.locator('[type="submit"]').click();
      await alert.locator('[data-ss135-places] button').click();
      const tracked=alert.locator('[data-ss135-history] .ss135-actions');
      await tracked.waitFor();
      assert.match(await tracked.textContent(),/Winterthur/);
      await tracked.locator('button').click();
      await tracked.waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  });
}

test('the supported country catalog has a direct laws and culture reference for every destination',()=>{
  const html=readFileSync(path.join(root,'index.html'),'utf8');
  const countries=JSON.parse(html.match(/^window\.SS_DATA=(.*);$/m)[1]).countries.countries;
  const refs=JSON.parse(html.match(/^const SS69_LINKS=(.*);$/m)[1]);
  assert.equal(countries.length,150);
  const urls=countries.map(({code})=>{
    assert.equal(typeof refs[code],'string',code);
    assert.match(refs[code],code==='CA'?/^https:\/\/www\.gov\.uk\/foreign-travel-advice\/canada\/safety-and-security$/:
      /^https:\/\/travel\.gc\.ca\/destinations\/[a-z0-9-]+$/,code);
    return refs[code];
  });
  assert.equal(new Set(urls).size,countries.length);
});
