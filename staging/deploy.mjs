import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (process.env.WORKERS_CI_BRANCH !== 'v135-premium-intelligence') {
  throw new Error('Only the V135 staging branch can deploy this Worker through Workers Builds.');
}
if (process.env.V135_PRIVATE_DEPLOY_APPROVED !== 'true') {
  throw new Error('V135 deployment is paused until the private staging route has been verified.');
}

execFileSync('npx',['--yes','wrangler@4.170.0','deploy','--config','staging/wrangler.toml'],{
  cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:'inherit'
});
