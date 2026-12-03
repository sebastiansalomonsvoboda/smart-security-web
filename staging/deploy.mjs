import { execFileSync } from 'node:child_process';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (process.env.WORKERS_CI_BRANCH !== 'v135-premium-intelligence') {
  throw new Error('Only the V135 staging branch can deploy this Worker through Workers Builds.');
}
if (process.env.V135_PRIVATE_DEPLOY_APPROVED !== 'true') {
  throw new Error('V135 deployment is paused until the private staging route has been verified.');
}

const cwd = fileURLToPath(new URL('../',import.meta.url));
const template = readFileSync(new URL('./wrangler.toml',import.meta.url),'utf8');
if (!/^workers_dev = false$/m.test(template) || !/^preview_urls = false$/m.test(template) ||
    !/^run_worker_first = true$/m.test(template)) {
  throw new Error('Unexpected staging routing or asset authorization configuration.');
}
const config = 'staging/.wrangler.approved.toml';
const configUrl = new URL('./.wrangler.approved.toml',import.meta.url);
writeFileSync(configUrl,template.replace(/^workers_dev = false$/m,'workers_dev = true'),{flag:'wx'});
try {
  execFileSync('npx',['--yes','wrangler@4.170.0','deploy','--config',config],{cwd,stdio:'inherit'});
} finally {
  unlinkSync(configUrl);
}
