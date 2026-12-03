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
await writeFile(join(output,'index.html'),html.replace(marker,"const ssLiveviewApi = '/v135-stage/liveview';"));
