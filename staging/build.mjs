import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../',import.meta.url));
const profile = process.argv[2];
const assetDirectory = profile === '--domain' ? '.domain-assets' : profile === '--brand' ? '.brand-assets' : '.assets';
const output = join(root,'staging',assetDirectory);
const files = [
  'v135.css','v135.js','v135.webmanifest','sw.js','icons',
  'ai-config.json','advisories.json','multi-advisories.json','news.json'
];

await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await Promise.all(files.map(file => cp(join(root,file),join(output,file),{recursive:true})));
await writeFile(join(output,'v135-config.json'),JSON.stringify({api:'/api/v135'})+'\n');

const html = await readFile(join(root,'index.html'),'utf8');
const marker = "const ssLiveviewApi = 'https://liveview.smart-security.workers.dev';";
if (html.split(marker).length !== 2) throw new Error('The staging camera API marker has changed.');
let staged = html.replace(marker,"const ssLiveviewApi = '/v135-stage/liveview';");
if (profile === '--domain') {
  const legacy = "const u=new URL('https://smart-security-ai.smart-security.workers.dev');";
  if (staged.split(legacy).length !== 2) throw new Error('The legacy AI endpoint marker has changed.');
  staged = staged.replace(legacy,"const u=new URL('/api/v135-beta/',location.origin);")
    .replace("new URL('/health',u)","new URL('health',u)")
    .replace("new URL('/ask',u)","new URL('ask',u)");
  await writeFile(join(output,'ai-config.json'),JSON.stringify({endpoint:'/api/v135-beta/',mode:'beta'})+'\n');
}
await writeFile(join(output,'index.html'),staged);
