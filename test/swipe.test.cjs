const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { chromium, devices } = require('playwright');

test('mobile swipe stays horizontal and respects route and control boundaries', async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage(devices['iPhone 13']);
    const app = readFileSync(require.resolve('../index.html'), 'utf8');
    await page.route('**/*', route => {
      if (route.request().isNavigationRequest()) return route.fulfill({ contentType: 'text/html', body: app });
      return route.fulfill({ status: 503 });
    });
    await page.goto('https://swipe.test/');
    const screen = page.locator('#screen');
    const sequence = ['home', 'travel', 'emergency', 'bot', 'more', 'liveview'];
    async function swipe(dx, dy, expected, { selector, tracks = true } = {}) {
      const before = await screen.getAttribute('data-swipe-route');
      const during = await screen.evaluate((pane, { dx, dy, selector }) => {
        const start = selector ? document.querySelector(selector) : pane;
        const event = (target, type, x, y) => target.dispatchEvent(new PointerEvent(type, {
          bubbles: true, isPrimary: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: y
        }));
        event(start, 'pointerdown', 180, 180);
        event(pane, 'pointermove', 180 + dx, 180 + dy);
        const matrix = new DOMMatrixReadOnly(getComputedStyle(pane).transform);
        event(pane, 'pointerup', 180 + dx, 180 + dy);
        return [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f];
      }, { dx, dy, selector });
      assert.deepEqual(during.slice(0, 4), [1, 0, 0, 1]);
      assert.equal(during[5], 0);
      assert.equal(during[4] !== 0, tracks, before);
      await page.waitForFunction(route => document.getElementById('screen').dataset.swipeRoute === route, expected);
      await page.waitForFunction(() => !document.getElementById('screen').style.transition);
    }
    await swipe(170, 0, 'home');
    await swipe(-20, 0, 'home');
    await swipe(-10, 170, 'home', { tracks: false });
    await swipe(-170, 0, 'home', { selector: '[data-ss-help-open]', tracks: false });
    await swipe(-55, 0, 'travel', { selector: '.quickgrid [data-go="travel"]' });
    await swipe(55, 0, 'home', { selector: '.topbar' });
    for (const route of sequence.slice(1)) await swipe(-170, 0, route);
    await swipe(-170, 0, 'liveview');
    for (const route of sequence.slice(0, -1).reverse()) await swipe(170, 0, route);

    const cdp = await page.context().newCDPSession(page);
    async function touchSweep(x,y,dx,dy) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let step=1;step<=8;step++) {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',
          touchPoints:[{x:x+dx*step/8,y:y+dy*step/8}]});
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    const title=await page.locator('.hero h1').boundingBox();
    await touchSweep(title.x+title.width*.8,title.y+title.height/2,-58,0);
    await page.waitForFunction(()=>document.getElementById('screen').dataset.swipeRoute==='travel',null,{timeout:4000});
    await page.waitForFunction(()=>!document.getElementById('screen').style.transition);
    await screen.locator('.travel-more').evaluate(details=>{details.open=true;});
    const surface=await screen.boundingBox();
    await touchSweep(surface.x+2,surface.y+surface.height*.7,0,-195);
    await page.waitForFunction(()=>document.getElementById('screen').scrollTop>30,null,{timeout:4000});
    assert.equal(await screen.getAttribute('data-swipe-route'),'travel');
  } finally {
    await browser.close();
  }
});
