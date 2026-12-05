import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {copyApprovedImages} from './approved-images.mjs';
import {privacyPublicationReady} from '../legal/privacy-copy.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const profile = process.argv[2];
const enablePrivacy=profile==='--domain' && process.argv.includes('--enable-privacy');
if(enablePrivacy && !privacyPublicationReady) throw new Error('Privacy copy has not been approved for publication.');
const enableAi = profile === '--domain' && process.argv.includes('--enable-ai');
const assetDirectory = profile === '--domain' ? (enableAi ? '.domain-ai-assets' : '.domain-assets') : profile === '--brand' ? '.brand-assets' : '.assets';
const output = join(root,'staging',assetDirectory);
const files = [
  'v135.css','occupancy/data.mjs','occupancy/ui.mjs','v135.js','v135.webmanifest','sw.js','icons',
  'ai-config.json','advisories.json','multi-advisories.json','news.json'
];

await rm(output,{recursive:true,force:true});
await mkdir(join(output,'occupancy'),{recursive:true});
await copyApprovedImages(join(root,'approved-images'),join(output,'media'));
await Promise.all(files.map(file => cp(join(root,file),join(output,file),{recursive:true})));
await writeFile(join(output,'v135-config.json'),JSON.stringify({api:'/api/v135'})+'\n');

const html = await readFile(join(root,'index.html'),'utf8');
const marker = "const ssLiveviewApi = 'https://liveview.smart-security.workers.dev';";
if (html.split(marker).length !== 2) throw new Error('The staging camera API marker has changed.');
let staged = html.replace(marker,"const ssLiveviewApi = '/v135-stage/liveview';");
if (profile === '--domain') {
  if (enablePrivacy) {
    const legalMarker='<!-- ALPINE-LEGAL-SETTINGS -->';
    if(staged.split(legalMarker).length!==2) throw new Error('Legal settings marker missing or duplicated.');
    staged=staged.replace(legalMarker,`
      <section class="ss42-more-list" aria-labelledby="alpine-legal-title">
        <h3 id="alpine-legal-title">\${aeCopy('Rechtliches','Legal','Mentions légales','Informazioni legali')}</h3>
        <a class="ss42-more-row" href="/datenschutz?lang=\${encodeURIComponent(appLang)}">
          <span class="ss42-more-icon" aria-hidden="true">▤</span>
          <b>\${aeCopy('Datenschutz / Datenschutzerklärung','Privacy notice','Déclaration de confidentialité','Informativa sulla privacy')}</b>
          <span aria-hidden="true">›</span>
        </a>
      </section>`);
    const partnerMarker='<!-- ALPINE-PARTNER-CONTACT -->';
    if(staged.split(partnerMarker).length!==2) throw new Error('Partner contact marker missing or duplicated.');
    staged=staged.replace(partnerMarker,`
      <div class="ss42-more-list">
        <a class="ss42-more-row" href="/datenschutz?lang=\${encodeURIComponent(appLang)}#kontakt">
          <span class="ss42-more-icon" aria-hidden="true">✦</span>
          <b>\${aeCopy('Werbepartner werden','Become an advertising partner','Devenir partenaire publicitaire','Diventa partner pubblicitario')}</b>
          <span aria-hidden="true">›</span>
        </a>
      </div>`);
  }
  const panel = /^function ss81Panel\(open=false\)\{[^\n]*$/m;
  const sync = /^function ss81Sync\(/m;
  const previous = staged.match(panel)?.[0];
  if (!previous?.includes('type="password"') || !sync.test(staged)) throw new Error('The legacy AI panel marker has changed.');
  const unavailable = "function ss81Panel(){return '<div class=\"note\" role=\"status\">'+aeCopy("+
    "'Die ältere KI-Beta ist auf dieser Testadresse nicht verfügbar.',"+
    "'The legacy AI beta is unavailable on this test address.',"+
    "'L’ancienne IA bêta est indisponible sur cette adresse de test.',"+
    "'La versione beta precedente dell’IA non è disponibile su questo indirizzo di prova.')+'</div>';}";
  if(enableAi){
    const legacy="const u=new URL('https://smart-security-ai.smart-security.workers.dev/');";
    const credentials=/<label>[^<]*<input type="password" name="code"[^>]*><\/label><label class="ss81-check"><input type="checkbox" name="remember"[^>]*>[^<]*<\/label>/;
    if(staged.split(legacy).length!==2 || !credentials.test(previous)) throw new Error('The legacy AI form marker has changed.');
    staged=staged.replace(panel,previous.replace(credentials,''))
      .replace(legacy,"const u=new URL('/api/v135-beta/',location.origin);");
  } else staged=staged.replace(panel,unavailable);
  await writeFile(join(output,'ai-config.json'),JSON.stringify(enableAi ? {mode:'private',endpoint:'/api/v135-beta/'} : {mode:'closed'})+'\n');
}
await writeFile(join(output,'index.html'),staged);
