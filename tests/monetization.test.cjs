const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { resolve, sep, extname } = require('node:path');
const { test, before, after } = require('node:test');
const { chromium } = require('playwright');

const root = resolve(__dirname, '..');
const formats = ['banner', 'sponsor', 'affiliate'];
const surfaces = ['home', 'travel', 'liveview'];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const cards = '.ss-monetization-card';
let server;
let browser;
let origin;

before(async () => {
  server = createServer(async (request, response) => {
    const file = resolve(root, '.' + new URL(request.url, 'http://localhost').pathname);
    try {
      if (!file.startsWith(root + sep)) throw new Error('Invalid path');
      const body = await readFile(file);
      response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((done, reject) => server.listen(0, '127.0.0.1', done).once('error', reject));
  origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});

after(async () => {
  await browser?.close();
  if (server?.listening) await new Promise(done => server.close(done));
});

async function open(t, width, language = 'de', variant = 'default', hash = '') {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  t.after(() => page.close());
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(value => localStorage.setItem('ss47-lang', value), language);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    external.push(url.hostname);
    if (url.hostname === 'geocoding-api.open-meteo.com') {
      return route.fulfill({ json: { results: [{ name: 'Winterthur', country: 'Schweiz', latitude: 47.5, longitude: 8.73 }] } });
    }
    if (url.hostname === 'liveview.smart-security.workers.dev') {
      return route.fulfill({ json: { webcams: [{ id: 1, title: 'Testkamera' }] } });
    }
    return route.abort();
  });
  if (variant !== 'default') {
    await page.route('**/monetization/config.js', route => {
      if (variant === 'missing') return route.abort();
      const campaigns = surfaces.flatMap(surface => formats.map(format => ({
        surface, format, approved: true, url: 'https://advertiser.example/offer?partner=smart-security',
        translations: { en: { title: '<img src=x onerror=alert(1)>', description: 'Test offer' }, fr: { title: 'Offre test', description: 'Coopération' } }
      })));
      const config = {
        enabled: variant !== 'off',
        placements: Object.fromEntries([...surfaces, 'emergency', 'bot'].map(surface =>
          [surface, { banner: true, sponsor: true, affiliate: true }])),
        campaigns: [
          { ...campaigns[0], approved: false, translations: { en: { title: 'Unapproved', description: 'Test' } } },
          { ...campaigns[0], url: 'javascript:alert(1)' },
          { ...campaigns[0], url: 'https://user:pass@advertiser.example/' },
          { ...campaigns[0], url: 'http://advertiser.example/' },
          ...campaigns,
          ...['emergency', 'bot'].map(surface => ({ ...campaigns[0], surface }))
        ],
        partnerEmail: 'ads@example.com'
      };
      if (variant === 'mixed') {
        config.placements.home.sponsor = false;
        config.campaigns.find(campaign => campaign.surface === 'home' && campaign.format === 'affiliate').approved = 'true';
      }
      return route.fulfill({ contentType: 'text/javascript', body: 'window.SMART_SECURITY_MONETIZATION_CONFIG = ' + JSON.stringify(config) });
    });
  }
  await page.goto(origin + '/index.html' + hash);
  await page.locator('#screen').waitFor();
  return { page, errors, external };
}

const nav = (page, tab) => page.locator('.nav-tab[data-tab="' + tab + '"]').click();
const count = (page, selector) => page.locator(selector).count();

test('production defaults, missing config and master switch fail closed', async t => {
  for (const variant of ['default', 'missing', 'off']) {
    const { page, errors, external } = await open(t, 390, 'de', variant);
    assert.equal(await count(page, cards), 0);
    assert.equal(await count(page, '.ss53-ad, .ss121-ad, .ss59-more-banner'), 0);
    await nav(page, 'travel');
    assert.equal(await count(page, cards), 0);
    await nav(page, 'more');
    await page.locator('.ss-monetization-partner summary').click();
    assert.match(await page.locator('.ss-monetization-partner').innerText(), /Werbepartner werden/);
    assert.equal(await count(page, '.ss-monetization-partner a'), variant === 'off' ? 1 : 0);
    await page.locator('[data-go=liveview]').click();
    assert.equal(await count(page, cards), 0);
    assert.equal(await count(page, '#ss126-form'), 1);
    assert.equal(external.some(host => /advertiser|googlesyndication|doubleclick/.test(host)), false);
    assert.deepEqual(errors, []);
  }
});

test('placement switches, explicit approval, URLs and text-only rendering', async t => {
  const { page, external, errors } = await open(t, 390, 'de', 'mixed');
  assert.equal(await count(page, cards), 1);
  const card = page.locator(cards);
  assert.equal(await card.getAttribute('data-ad-format'), 'banner');
  assert.match(await card.innerText(), /<img src=x onerror=alert\(1\)>/);
  assert.equal(await count(page, cards + ' img'), 0);
  const link = card.locator('a');
  assert.equal(await link.getAttribute('href'), 'https://advertiser.example/offer?partner=smart-security');
  assert.equal(await link.getAttribute('rel'), 'sponsored noopener noreferrer');
  assert.equal(await link.getAttribute('referrerpolicy'), 'no-referrer');
  assert.equal(await link.getAttribute('target'), '_blank');
  assert.equal(external.includes('advertiser.example'), false);
  assert.deepEqual(errors, []);
});

test('responsive advertising, locale fallback and critical navigation', async t => {
  for (const [width, language, disclosure] of [[320, 'de', /Provision/], [768, 'fr', /commission/], [1440, 'ar', /commission/]]) {
    const { page, external, errors } = await open(t, width, language, 'enabled');
    async function checkAds() {
      assert.equal(await count(page, cards), 3);
      assert.match(await page.locator('.ss-monetization-disclosure').innerText(), disclosure);
      assert.equal(await page.locator(cards).first().getAttribute('lang'), language === 'ar' ? 'en' : language);
      assert.equal(await page.locator('.ss-monetization-description').first().getAttribute('lang'), language === 'fr' ? 'fr' : 'en');
      assert.equal(await page.locator(cards).evaluateAll(nodes => nodes.every(node => {
        const box = node.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && node.scrollWidth <= node.clientWidth;
      })), true);
    }
    await checkAds();
    await nav(page, 'travel');
    await checkAds();
    assert.equal(await count(page, '#travel-country'), 1);
    assert.equal(await count(page, '#riskMount'), 1);
    await page.locator('#travel-country').selectOption('DE');
    await checkAds();
    await nav(page, 'emergency');
    assert.equal(await count(page, cards + ', .ss-monetization-partner'), 0);
    const call = page.locator('[data-ss-call]').first();
    await call.click();
    await page.locator('#ss-call-dialog[open] [data-cancel]').click();
    await nav(page, 'bot');
    assert.equal(await count(page, cards + ', .ss-monetization-partner'), 0);
    const chat = page.locator('#chatbox');
    const responses = await chat.locator('[data-bot-read]').count();
    await page.locator('#chat-input').fill('hello');
    await page.locator('#chat-form button[type=submit]').click();
    await chat.locator('[data-bot-read]').nth(responses).waitFor();
    assert.equal(await count(page, cards), 0);
    await nav(page, 'more');
    await page.locator('.ss-monetization-partner summary').click();
    assert.match(await page.locator('.ss-monetization-partner a').getAttribute('href'), /^mailto:ads@example\.com\?subject=/);
    await page.locator('[data-go=liveview]').click();
    await checkAds();
    assert.equal(await count(page, '#ss126-form'), 1);
    assert.equal(external.some(host => /advertiser|googlesyndication|doubleclick/.test(host)), false);
    assert.deepEqual(errors, []);
  }
});

test('LIVE VIEW deep link, place selection and camera layout work with ads enabled', async t => {
  const { page, errors } = await open(t, 1024, 'de', 'enabled', '#liveview');
  await page.locator('#ss126-form button[type=submit]').click();
  assert.match(await page.locator('#ss126-status').innerText(), /gültige Koordinaten/);
  await page.locator('#ss132-city').fill('Winterthur');
  await page.locator('#ss126-form button[type=submit]').click();
  await page.locator('#ss127-choices button').click();
  await page.locator('.ss131-camera h3').getByText('Testkamera').waitFor();
  await page.locator('[data-ss131-cols="3"]').click();
  assert.equal(await page.locator('#ss126-results').getAttribute('data-cols'), '3');
  await page.locator('#ss131-refresh').click();
  await page.locator('.ss131-camera').waitFor();
  assert.equal(await count(page, cards), 3);
  assert.deepEqual(errors, []);
});
