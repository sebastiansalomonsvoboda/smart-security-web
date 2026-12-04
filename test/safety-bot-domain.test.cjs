const assert = require('node:assert/strict');
const {test} = require('node:test');
const {execFileSync} = require('node:child_process');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.join(__dirname,'..');

test('closed domain Safety-Bot keeps compact controls and a usable composer',async()=>{
  execFileSync(process.execPath,['staging/build.mjs','--domain'],{cwd:root});
  const assets=path.join(root,'staging','.domain-assets');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    for (const width of [320,390]) {
      const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
      try {
        await page.addInitScript(()=>localStorage.setItem('ss-lang','de'));
        await page.route('**/*',async route=>{
          const url=new URL(route.request().url());
          if(url.origin!=='https://security.alpine-eye.com') return route.abort();
          if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/v135-stage/')) return route.fulfill({status:503,json:{error:'not_ready'}});
          const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
          const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
          try { return route.fulfill({contentType:types[path.extname(name)]||'application/octet-stream',body:readFileSync(path.join(assets,name))}); } catch { return route.fulfill({status:404,body:''}); }
        });
        await page.goto('https://security.alpine-eye.com/');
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
        await page.locator('#chat-input').fill('Hotel unsicher');
        assert.equal(await menu.evaluate(node=>node.open),false);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
});
