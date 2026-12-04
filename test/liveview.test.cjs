const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test, before, after } = require('node:test');
const { chromium, devices, webkit } = require('playwright');

const app = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const api = 'https://liveview.smart-security.workers.dev';
const appUrl = 'https://app.smart-security.workers.dev';
const registry = [
  { id: 'windy', name: 'Windy', status: 'configured' },
  { id: 'feratel', name: 'Feratel', status: 'pending_integration' }
];
const iphone = devices['iPhone 13'];
const cases = [
  { name: 'Winterthur', latitude: 47.5, longitude: 8.73, country: 'Switzerland' },
  { name: 'Dubai', latitude: 25.2048, longitude: 55.2708, country: 'United Arab Emirates' },
  { name: 'New York', latitude: 40.7128, longitude: -74.006, country: 'United States' }
];

let desktop;
let mobile;
before(async () => {
  desktop = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  mobile = process.env.LIVEVIEW_WEBKIT === '1' ? await webkit.launch() : desktop;
});
after(async () => {
  if (mobile !== desktop) await mobile?.close();
  await desktop?.close();
});

for (const place of cases) {
  for (const isMobile of [false, true]) {
    test(`${place.name} on ${isMobile ? 'iPhone viewport' : 'desktop'}`, async () => {
      const context = await (isMobile ? mobile : desktop).newContext(isMobile
        ? { ...iphone } : { viewport: { width: 1440, height: 900 } });
      try {
        const page = await context.newPage();
        const requests = [];
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const firstRadius = isMobile ? '1' : '5';
        const secondRadius = isMobile ? '5' : '10';
        let fail = false;
        let empty = true;
        const fixture = id => ({
          id, sourceId: 'windy:' + id, provider: 'windy', providerName: 'Windy',
          title: 'Test fixture ' + id,
          images: { current: { preview: 'https://imgproxy.windy.com/test-fixture.png' } },
          urls: { detail: 'https://www.windy.com/webcams/' + id },
          lastUpdatedOn: '2026-12-01T20:00:00Z',
          player: Object.fromEntries(['live', 'day', 'month', 'year', 'lifetime'].map(period =>
            [period, 'https://webcams.windy.com/webcams/public/embed/player/' + id + '/' + period]))
        });
        await page.route('**/*', async route => {
          const url = new URL(route.request().url());
          if (url.origin === appUrl && url.pathname === '/') {
            return route.fulfill({ contentType: 'text/html', body: app });
          }
          if (url.origin === appUrl && ['/v135.js', '/v135.css'].includes(url.pathname)) {
            return route.fulfill({
              contentType: url.pathname.endsWith('.js') ? 'application/javascript' : 'text/css',
              body: readFileSync(path.join(__dirname, '..', path.basename(url.pathname)))
            });
          }
          if (url.origin === appUrl && url.pathname.endsWith('.json')) {
            return route.fulfill({ contentType: 'application/json', body: '{}' });
          }
          if (url.hostname === 'geocoding-api.open-meteo.com') {
            assert.equal(url.searchParams.get('name'), place.name);
            return route.fulfill({ json: { results: [place] } });
          }
          if (url.hostname === 'imgproxy.windy.com') {
            return route.fulfill({ contentType: 'image/svg+xml',
              body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"/>' });
          }
          if (url.origin !== api) return route.abort();
          const headers = { 'access-control-allow-origin': appUrl };
          if (url.pathname === '/providers') return route.fulfill({ headers, json: { providers: registry } });
          requests.push(url.searchParams);
          if (fail) return route.fulfill({ status: 502, headers, json: { error: 'fixture failure' } });
          let webcams = [fixture(1), fixture(1)];
          let nextCursor = '{"windy":2}';
          if (empty && url.searchParams.get('radius') === firstRadius) {
            webcams = [];
            nextCursor = null;
          } else if (url.searchParams.has('cursor')) {
            webcams = [fixture(1), fixture(2)];
            nextCursor = null;
          }
          return route.fulfill({ headers, json: { webcams, nextCursor, providers: registry } });
        });

        await page.goto(appUrl + '/');
        const action = page.locator('.hero-actions [data-go="liveview"]');
        await action.waitFor();
        assert.equal(await page.locator('.quickgrid .quick-card').count(), 8);
        assert.equal(await page.locator('.quickgrid [data-go="liveview"]').count(), 0);
        const symbol = action.locator('.hero-action-icon[aria-hidden="true"]');
        assert.ok(await symbol.isVisible());
        assert.match(await action.ariaSnapshot(), /button "LIVE VIEW"/);
        const assertActionRow = async () => {
          const actions = await page.locator('.hero-actions button').evaluateAll(buttons =>
            buttons.map(button => {
              const { x, right, y, height } = button.getBoundingClientRect();
              const style = getComputedStyle(button);
              const icon = button.querySelector('.hero-action-icon');
              const label = button.querySelector('.hero-action-label');
              const iconBox = icon.getBoundingClientRect();
              const labelBox = label.getBoundingClientRect();
              return {
                go: button.dataset.go, x, right, y, height,
                font: [style.fontFamily, style.fontSize, style.fontWeight],
                icon: [iconBox.width, iconBox.height],
                gap: Math.abs(iconBox.right - labelBox.left)
              };
            }));
          assert.deepEqual(actions.map(button => button.go), ['emergency', 'ai', 'liveview']);
          assert.equal(new Set(actions.map(button => button.y)).size, 1);
          assert.ok(actions[0].right <= actions[1].x && actions[1].right <= actions[2].x);
          assert.ok(actions.every(button => button.height >= 44 && button.height === actions[0].height));
          for (const button of actions) {
            assert.deepEqual(button.font, actions[0].font);
            assert.deepEqual(button.icon, [12, 12]);
            assert.equal(button.gap, 4);
          }
          assert.ok(actions[2].right <= page.viewportSize().width);
        };
        await assertActionRow();
        if (isMobile) {
          const allTilesVisible = await page.locator('.quickgrid').evaluate(el => {
            const screen = document.getElementById('screen');
            return el.getBoundingClientRect().bottom <= screen.getBoundingClientRect().bottom;
          });
          assert.ok(allTilesVisible);
          await page.setViewportSize({ width: 320, height: 568 });
          await assertActionRow();
          await page.setViewportSize(iphone.viewport);
        }
        await action.click();
        await page.locator('#ss126-form').waitFor();
        await page.locator('#screen .back[data-go="home"]').click();
        await action.waitFor();

        await page.locator('.nav-tab[data-tab="more"]').click();
        const tools = page.locator('.ss-more-tools');
        const partner = page.locator('[data-ss-ad-slot="more-banner"]');
        assert.deepEqual(await tools.locator('[data-go]').evaluateAll(buttons =>
          buttons.map(button => button.dataset.go)), ['ai', 'liveview', 'travelreport', 'smartalert', 'transport', 'check', 'topics', 'premium']);
        if (isMobile) {
          const partnerFits = () => partner.evaluate(el => {
            const area = el.getBoundingClientRect();
            const screen = document.getElementById('screen').getBoundingClientRect();
            return area.top >= screen.top && area.bottom <= screen.bottom;
          });
          assert.ok(await partnerFits());
          await page.setViewportSize({ width: 320, height: 568 });
          assert.ok(await partnerFits());
          await page.setViewportSize(iphone.viewport);
        }
        const info = page.locator('.ss-more-group').nth(0);
        const settings = page.locator('.ss-more-group').nth(1);
        assert.equal(await page.locator('.ss-more-group[open]').count(), 0);
        await info.locator(':scope > summary').click();
        assert.ok(await tools.locator('[data-go="premium"]').isVisible());
        await info.locator('.ss92-info summary').first().click();
        assert.ok(await info.locator('.ss106-book-actions a').first().isVisible());
        await info.locator('.ss92-info summary').last().click();
        assert.match(await info.locator('.ss92-info[open]').last().textContent(), /Sebastian/);
        await info.locator(':scope > summary').click();
        await settings.locator(':scope > summary').click();
        assert.ok(await settings.locator('[data-ss42-language]').isVisible());
        assert.ok(await settings.locator('[data-go="check"]').isVisible());
        assert.ok(await settings.locator('.ss42-privacy summary').isVisible());
        const about = settings.locator('.ss-about-app');
        const version = about.locator('small');
        assert.equal(await version.isVisible(), false);
        await about.locator('summary').click();
        assert.ok(await version.isVisible());
        assert.equal(await version.textContent(), 'Version: V138');
        await settings.locator(':scope > summary').click();
        await page.locator('.ss42-more-row[data-go="liveview"]').click();
        await page.locator('#ss126-form').waitFor();
        await page.locator('#screen .back[data-go="more"]').click();
        await page.locator('.ss42-more-row[data-go="liveview"]').waitFor();

        await page.goto(appUrl + '/#liveview');
        await page.locator('#screen .back[data-go="more"]').waitFor();
        await page.locator('.nav-tab[data-tab="home"]').click();
        await action.click();
        assert.equal(await page.title(), 'ALPINE EYE SECURITY');
        assert.equal(await page.locator('meta[name="alpine-app-version"]').getAttribute('content'),'V138');
        assert.doesNotMatch(await page.locator('.topbar').innerText(), /\bV\d{2,}\b/);
        const select = page.locator('[name="provider"]');
        await select.locator('option[value="feratel"][disabled]').waitFor({ state: 'attached' });
        const radius = page.locator('[name="radius"]');
        assert.equal(await radius.inputValue(), '10');
        assert.deepEqual(await radius.locator('option').allTextContents(), ['1', '5', '10', '25', '50', '100', '250']);
        await radius.selectOption(firstRadius);
        await page.locator('#ss132-city').fill(place.name);
        await page.locator('#ss126-form [type="submit"]').click();
        await page.locator('#ss127-choices button').click();
        const expand = page.locator('#ss126-results > button');
        await expand.waitFor();
        assert.match(await expand.textContent(), new RegExp(secondRadius + ' km'));
        assert.deepEqual(requests.map(query => query.get('radius')), [firstRadius]);
        await expand.click();
        await page.locator('.ss131-camera').waitFor();
        assert.equal(requests[0].get('lat'), String(place.latitude));
        assert.equal(requests[0].get('lon'), String(place.longitude));
        assert.deepEqual(requests.slice(0, 2).map(query => query.get('radius')), [firstRadius, secondRadius]);
        assert.equal(requests[0].get('providers'), 'all');
        assert.match(await page.locator('.ss131-camera .mini-muted').first().textContent(), /Windy/);
        assert.equal(await page.locator('.ss131-camera').count(), 1);
        const firstCard = page.locator('.ss131-camera').first();
        const history = firstCard.locator('.ss131-history');
        const summary = history.locator('summary');
        assert.match(await firstCard.locator('.ss131-meta').textContent(), /2026/);
        assert.match(await firstCard.locator('.ss131-meta a').getAttribute('href'), /\/live$/);
        assert.equal(await history.locator('a:visible').count(), 0);
        const actionBounds = await firstCard.locator('.ss131-actions > *').evaluateAll(elements =>
          elements.map(element => element.getBoundingClientRect().y));
        assert.equal(actionBounds.length, 3);
        assert.ok(actionBounds.every(y => y === actionBounds[0]));
        await summary.click();
        assert.deepEqual(await history.locator('a:visible').evaluateAll(links =>
          links.map(link => new URL(link.href).pathname.split('/').at(-1))), ['day', 'month', 'year', 'lifetime']);
        await summary.press('Escape');
        assert.equal(await history.locator('a:visible').count(), 0);

        await firstCard.locator('.ss131-actions button').click();
        await page.locator('.ss131-zoom[open]').waitFor();
        await page.locator('.ss131-zoom button').click();
        await page.locator('.ss131-zoom').waitFor({ state: 'detached' });
        await page.locator('#ss126-results > button').click();
        await page.getByText('Test fixture 2', { exact: true }).waitFor();
        assert.equal(requests.at(-1).get('cursor'), '{"windy":2}');
        assert.equal(await page.locator('.ss131-camera').count(), 2);

        const quad = await page.locator('.ss131-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns);
        assert.equal(quad.split(' ').length, 2);
        await page.locator('[data-ss131-cols="3"]').click();
        const columns = await page.locator('.ss131-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns);
        assert.equal(columns.split(' ').length, 3);
        const overflow = await page.locator('.ss131-grid').evaluate(el => el.scrollWidth - el.clientWidth);
        assert.equal(overflow, 0);
        if (isMobile) {
          await page.setViewportSize({ width: 320, height: 700 });
          const narrow = await page.locator('.ss131-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns);
          assert.equal(narrow.split(' ').length, 2);
          await page.setViewportSize(iphone.viewport);
        }
        const shell = await page.locator('.shell').boundingBox();
        assert.ok(isMobile ? shell.width <= iphone.viewport.width : shell.width > 900);
        assert.equal(await page.locator('a[href="https://winterthur.roundshot.com/"]').count(),
          place.name === 'Winterthur' ? 1 : 0);

        empty = false;
        fail = true;
        await select.selectOption('windy');
        const retry = page.locator('#ss126-results > button');
        await retry.waitFor();
        assert.match(await retry.textContent(), /Retry|Erneut/i);
        assert.equal(requests.at(-1).get('providers'), 'windy');
        fail = false;
        await retry.click();
        await page.locator('.ss131-camera').waitFor();
        assert.equal(requests.at(-1).get('radius'), secondRadius);
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    });
  }
}
