const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');

const script = fs.readFileSync(
  require.resolve('../automation/v139-travel-acceptance.browser.js'), 'utf8'
);

async function run(host, tier, reportResponses) {
  const calls = [];
  const result = await vm.runInNewContext(script + '\nverifyTravelReport()', {
    location: {hostname: host},
    document: {getElementById: () => ({addEventListener() {}})},
    AbortSignal,
    setTimeout: callback => callback(),
    fetch: async (path, options) => {
      const body = options.body && JSON.parse(options.body);
      calls.push([path, body]);
      if (path.endsWith('/access')) return new Response(null, {status: 204});
      if (path.endsWith('/entitlements')) return Response.json({tier});
      if (path.endsWith('/health')) return Response.json({ai: true, subject: 'private'});
      if (path.endsWith('/weather')) return tier === 'premium'
        ? Response.json({days: [{date: body.start, min: 0, max: 5, rain: 0}]})
        : Response.json({error: 'premium_required'}, {status: 403});
      if (path.endsWith('/report')) {
        const report = reportResponses.shift();
        if(report instanceof Error) throw report;
        return Response.json(report.body, {status: report.status});
      }
      assert.equal(path, '/app');
      return new Response('<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>');
    }
  });
  return {result, calls};
}

test('signed-in basic diagnoses both permission responses without exposing identity', async () => {
  const {result, calls} = await run('v138-test.alpine-eye.com', 'basic', [
    {status: 403, body: {error: 'premium_required'}}
  ]);
  assert.equal(result.checks.report.reason, 'premium_required');
  assert.equal(result.checks.weather.reason, 'premium_required');
  assert.equal(calls.filter(([path]) => path.endsWith('/report')).length, 1);
  assert.doesNotMatch(JSON.stringify(result), /subject|London/);
});

test('signed-in premium distinguishes a fresh result from a cache hit', async () => {
  const created = new Date().toISOString();
  const {result, calls} = await run('v138-test.alpine-eye.com', 'premium', [
    {status: 200, body: {text: 'private text', created, cached: true}},
    {status: 200, body: {text: 'private text', created, cached: false}}
  ]);
  assert.equal(result.checks.report.generated, true);
  assert.equal(result.checks.weather.numeric, true);
  assert.equal(result.checks.analytics.beaconMarker, true);
  assert.deepEqual(calls.filter(([path]) => path.endsWith('/report')).map(([, body]) => body.profile),
    ['general', 'business']);
  assert.doesNotMatch(JSON.stringify(result), /private text/);
});

test('LIVE diagnostics only read Access and entitlement status', async () => {
  const {calls} = await run('security.alpine-eye.com', 'premium', []);
  assert.deepEqual(calls.map(([path]) => path), ['/api/v135/staging/access', '/api/v135/entitlements']);
});

test('one failed report transport is retried with the same payload', async () => {
  const created = new Date().toISOString();
  const {result, calls} = await run('v138-test.alpine-eye.com', 'premium', [
    new TypeError('fixture transport failure'),
    {status: 200, body: {text: 'private text', created, cached: false}}
  ]);
  const reports=calls.filter(([path])=>path.endsWith('/report'));
  assert.equal(reports.length,2);
  assert.deepEqual(reports[0],reports[1]);
  assert.equal(result.checks.report.retryOf,'transport');
  assert.equal(result.checks.report.generated,true);
});
