import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {copyApprovedImages} from './approved-images.mjs';
import {privacyPublicationReady} from '../legal/privacy-copy.mjs';
import {quarantineLegacyReports} from './report-quarantine.mjs';
import {REPORT_STORAGE_META} from './report-storage.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const profile = process.argv[2];
const enablePrivacy=profile==='--domain' && process.argv.includes('--enable-privacy');
if(enablePrivacy && !privacyPublicationReady) throw new Error('Privacy copy has not been approved for publication.');
const visitor=profile==='--domain' && process.argv.includes('--public-visitor');
const travelTest=profile==='--domain' && process.argv.includes('--private-travel-test');
const enableAi = profile === '--domain' && process.argv.includes('--enable-ai');
if((visitor||travelTest)&&(enableAi||enablePrivacy||process.env.ALPINE_PARTNER_EMAIL)||visitor&&travelTest){
  throw new Error('Travel build requires a single profile, closed legacy AI, paused privacy and no public partner contact.');
}
const assetDirectory = travelTest ? '.travel-test-assets' : visitor ? '.visitor-assets' : profile === '--domain' ? (enableAi ? '.domain-ai-assets' : '.domain-assets') : profile === '--brand' ? '.brand-assets' : '.assets';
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
  const panel = /^function ss81Panel\(open=false\)\{[^\n]*$/m;
  const sync = /^function ss81Sync\(/m;
  const unavailable = "function ss81Panel(){return '<div class=\"note\" role=\"status\">'+aeCopy("+
    "'Die ältere KI-Beta ist auf dieser Testadresse nicht verfügbar.',"+
    "'The legacy AI beta is unavailable on this test address.',"+
    "'L’ancienne IA bêta est indisponible sur cette adresse de test.',"+
    "'La versione beta precedente dell’IA non è disponibile su questo indirizzo di prova.')+'</div>';}";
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
  const previous = staged.match(panel)?.[0];
  if (!previous?.includes('type="password"') || !sync.test(staged)) throw new Error('The legacy AI panel marker has changed.');
  if(enableAi||visitor||travelTest){
    const legacy="const u=new URL('https://smart-security-ai.smart-security.workers.dev/');";
    const credentials=/<label>[^<]*<input type="password" name="code"[^>]*><\/label><label class="ss81-check"><input type="checkbox" name="remember"[^>]*>[^<]*<\/label>/;
    if(staged.split(legacy).length!==2 || !credentials.test(previous)) throw new Error('The legacy AI form marker has changed.');
    staged=staged.replace(panel,previous.replace(credentials,''))
      .replace(legacy,"const u=new URL('"+(visitor||travelTest?'/api/v135/assistant/':'/api/v135-beta/')+"',location.origin);");
  } else staged=staged.replace(panel,unavailable);
  await writeFile(join(output,'ai-config.json'),JSON.stringify(enableAi ? {mode:'private',endpoint:'/api/v135-beta/'} : {mode:'closed'})+'\n');
}
if(visitor||travelTest){
  const archiveMeta='<meta name="'+REPORT_STORAGE_META+'" content="">';
  const archiveScript='<script id="ae-report-quarantine">window.alpineReportQuarantine=('+quarantineLegacyReports.toString()+')();</script>';
  function withQuarantine(html){
    return html.replace('</head>',archiveMeta+archiveScript+'</head>');
  }
  const languageButton=/<button id="langToggle"[^>]*>[^<]*<\/button>/g;
  if([...staged.matchAll(languageButton)].length!==1) throw new Error('Visitor header language button missing or duplicated.');
  const sessionControl=signedIn=>`<details class="ae-account" data-signed-in="${signedIn}">
    <summary aria-label="Konto">Konto</summary>
    <a id="ae-visitor-session" href="${signedIn?'/cdn-cgi/access/logout':'/app'}">${signedIn?'Abmelden':'Anmelden'}</a>
  </details>`;
  const accountScript=`<script>
(() => {
 const account=document.querySelector('.ae-account');
 const parking=account.parentElement;
 const summary=account.querySelector('summary');
 const link=account.querySelector('a');
 const labels={de:['Konto','Anmelden','Abmelden'],en:['Account','Sign in','Sign out'],fr:['Compte','Se connecter','Se déconnecter'],it:['Account','Accedi','Esci']};
 function updateLabels(){
   const [name,signIn,signOut]=labels[document.documentElement.lang]??labels.en;
   summary.setAttribute('aria-label',name);
   summary.textContent=name;
   link.textContent=account.dataset.signedIn==='true'?signOut:signIn;
 }
 new MutationObserver(updateLabels).observe(document.documentElement,{attributeFilter:['lang']});
 document.addEventListener('click',event=>{
   if(!account.contains(event.target)) account.open=false;
 });
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&account.open){
     account.open=false;
     if(account.contains(document.activeElement)) summary.focus();
   }
 });
 const privateView=account.dataset.signedIn==='true';
 async function checkSession(){
   try{
     const response=await fetch('/app',{method:'HEAD',redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(5000)});
     account.dataset.signedIn=String(response.status===200);
     link.setAttribute('href',response.status===200?'/cdn-cgi/access/logout':'/app');
     updateLabels();
   }catch{}
 }
 window.addEventListener('pageshow',event=>{
   account.open=false;
   if(privateView&&event.persisted) location.reload();
   if(!privateView) void checkSession();
 });
 updateLabels();
 const screen=document.getElementById('screen');
 function placeAccount(){
   const destination=screen.querySelector('#ae-account-slot')||parking;
   if(account.parentElement===destination)return;
   account.open=false;
   destination.append(account);
 }
 new MutationObserver(placeAccount).observe(screen,{childList:true});
 placeAccount();
})();
</script>`;
  function withAccount(source,signedIn){
    return source.replace('</header>','</header><div id="ae-account-parking" hidden>'+sessionControl(signedIn)+'</div>')
      .replace('</body>',accountScript+'</body>');
  }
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
  const guestSource=staged.replace(panel,unavailable);
  const guest=withAccount(guestSource,false).replace('</header>','</header>'+visitorScript)
    .replace('<body>','<body data-ae-visitor>')
    .replace(/\blocalStorage\b/g,'alpineGuestStorage')
    .replace(/<script[^>]*src=["']\.\/v135\.js[^>]*><\/script>/ig,'')
    .replace("navigator.serviceWorker.register('./sw.js').catch(()=>{});","");
  if(guest.includes('src="./v135.js')||/\blocalStorage\b|serviceWorker\.register/.test(guest)){
    throw new Error('Visitor build can access protected browser storage or service worker.');
  }
  staged=withQuarantine(withAccount(staged,true)).replace('<body>','<body data-ae-protected-feeds>');
  if(!staged.includes('<body data-ae-protected-feeds>')) throw new Error('Protected feed marker missing.');
  staged=staged.replace("navigator.serviceWorker.register('./sw.js')","navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})");

  const hash=createHash('sha256');
  const guestHtml=withQuarantine(guest);
  hash.update(staged).update(guestHtml).update(buildRefresh.toString());
  for(const file of files.filter(file=>file!=='icons')){
    hash.update(file).update(await readFile(join(output,file)));
  }
  const build=hash.digest('hex').slice(0,24);
  function stamp(source){
    return source
      .replace(/(\.\/v135\.(?:js|css))\?v=[^"']+/g,'$1?v='+build)
      .replace('</head>',`<meta name="alpine-eye-build" content="${build}"><script>(${buildRefresh.toString()})();</script></head>`);
  }
  await writeFile(join(output,'v135-config.json'),JSON.stringify({api:'/api/v135',build})+'\n');
  if(visitor) await writeFile(join(output,'visitor.html'),stamp(guestHtml));
  staged=stamp(staged);
}
await writeFile(join(output,'index.html'),staged);
if(travelTest){
  await cp(join(root,'automation/v139-travel-acceptance.browser.js'),join(output,'travel-acceptance.js'));
  await writeFile(join(output,'travel-acceptance.html'),`<!doctype html>
<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>ALPINE EYE · Reisebericht-Abnahme</title>
<main><h1>Geschützte Reisebericht-Abnahme</h1><p>Prüft Access und PREMIUM. Ein berechtigtes Testkonto sendet bei Klick eine synthetische KI- und Wetteranfrage für London.</p>
<button id="run-travel-acceptance" type="button">Prüfung starten</button>
<pre id="travel-acceptance-result" aria-live="polite"></pre><p><a href="/app">Zur Test-App</a></p></main>
<script src="/travel-acceptance.js" defer></script></html>`);
}

// A normal navigation fetches the latest document. On returning to an open
// V139 tab, check the build without touching storage or drafts.
function buildRefresh(){
  const current=document.querySelector('meta[name="alpine-eye-build"]').content;
  let checking=false;
  let edited=false;
  document.addEventListener('input',event=>{
    if(event.target.closest?.('#screen form')) edited=true;
  },true);
  async function check(){
    if(checking||edited||document.visibilityState==='hidden') return;
    checking=true;
    try{
      const response=await fetch('/v135-config.json',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
      if(!response.ok) return;
      const {build}=await response.json();
      if(!edited&&!document.hidden&&/^[a-f0-9]{24}$/.test(build??'')&&build!==current) location.reload();
    }catch{}
    finally{checking=false;}
  }
  document.addEventListener('visibilitychange',()=>void check());
  window.addEventListener('pageshow',event=>{if(event.persisted) void check();});
}
