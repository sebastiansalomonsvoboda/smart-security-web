import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {copyApprovedImages} from './approved-images.mjs';
import {privacyPublicationReady} from '../legal/privacy-copy.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const profile = process.argv[2];
const enablePrivacy=profile==='--domain' && process.argv.includes('--enable-privacy');
if(enablePrivacy && !privacyPublicationReady) throw new Error('Privacy copy has not been approved for publication.');
const visitor=profile==='--domain' && process.argv.includes('--public-visitor');
const enableAi = profile === '--domain' && process.argv.includes('--enable-ai');
if(visitor&&(enableAi||enablePrivacy||process.env.ALPINE_PARTNER_EMAIL)){
  throw new Error('Visitor build requires closed AI, paused privacy and no public partner contact.');
}
const assetDirectory = visitor ? '.visitor-assets' : profile === '--domain' ? (enableAi ? '.domain-ai-assets' : '.domain-assets') : profile === '--brand' ? '.brand-assets' : '.assets';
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
  const partnerEmail=process.env.ALPINE_PARTNER_EMAIL?.trim();
  if(partnerEmail){
    if(!/^[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(partnerEmail)){
      throw new Error('Invalid public partner contact address.');
    }
    const marker='<meta name="alpine-eye-partner-contact" content="">';
    if(staged.split(marker).length!==2) throw new Error('Partner contact marker missing or duplicated.');
    staged=staged.replace(marker,`<meta name="alpine-eye-partner-contact" content="${partnerEmail}">`);
  }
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
if(visitor){
  const sessionLink='<a id="ae-visitor-session" href="/cdn-cgi/access/logout" style="display:flex;justify-content:flex-end;align-items:center;min-height:44px;padding-inline:1rem">Cloudflare Access · Abmelden / Sign out</a>';
  const sessionPosition='<div class="scrollpane" id="screen"';
  if(staged.split(sessionPosition).length!==2) throw new Error('Visitor session marker missing.');
  staged=staged.replace(sessionPosition,sessionLink+sessionPosition);
  const visitorScript=`<script>
const alpineGuestData=new Map();
const alpineGuestStorage=window.alpineGuestStorage={
 getItem:key=>alpineGuestData.get(key)??null,
 setItem:(key,value)=>alpineGuestData.set(key,String(value)),
 removeItem:key=>alpineGuestData.delete(key)
};
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-go="ai"],[data-go="liveview"],[data-go="travelreport"],[data-go="smartalert"]');
 if(!trigger)return;
 event.preventDefault();event.stopImmediatePropagation();
 location.assign('/app');
},true);
</script>`;
  const guestLink='<a id="ae-visitor-session" href="/app" style="display:flex;justify-content:flex-end;align-items:center;min-height:44px;padding-inline:1rem">Cloudflare Access · Anmelden / Sign in</a>';
  const guest=staged.replace(sessionLink,guestLink+visitorScript)
    .replace(/\blocalStorage\b/g,'alpineGuestStorage')
    .replace(/<script[^>]*src=["']\.\/v135\.js[^>]*><\/script>/ig,'')
    .replace("navigator.serviceWorker.register('./sw.js').catch(()=>{});","");
  if(guest.includes('src="./v135.js')||/\blocalStorage\b|serviceWorker\.register/.test(guest)){
    throw new Error('Visitor build can access protected browser storage or service worker.');
  }
  await writeFile(join(output,'visitor.html'),guest);
}
await writeFile(join(output,'index.html'),staged);
