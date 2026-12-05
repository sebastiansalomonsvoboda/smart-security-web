import {copy,languages,privacyPublicationReady} from './privacy-copy.mjs';

const escape = value => value.replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

export function renderPrivacy(language='de'){
  const lang=languages.includes(language)?language:'de';
  const page=copy[lang];
  const navigation=languages.map(item=>`<a href="/datenschutz?lang=${item}" hreflang="${item}" lang="${item}"${item===lang?' aria-current="page"':''}>${item.toUpperCase()}</a>`).join('');
  const sections=page.sections.map(([title,body],index)=>{
    const email=index===0 && body.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)?.[0];
    const paragraph=email ? escape(body).replace(escape(email),`<a href="mailto:${escape(email)}">${escape(email)}</a>`) : escape(body);
    return `<section${index===0?' id="kontakt"':''}><h2>${escape(title)}</h2><p>${paragraph}</p></section>`;
  }).join('');
  return `<!doctype html><html lang="${lang}"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)} · ALPINE EYE SECURITY</title>
<style>
:root{color-scheme:light;background:#f6f5f2;color:#081326;font-family:"Avenir Next",Avenir,system-ui,sans-serif}
body{margin:0}header{background:#081326;color:#d6ba80}header div,main{max-width:48rem;margin:auto;padding:1rem clamp(1rem,4vw,2rem)}
header div{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between}
header strong,h1,h2{font-weight:600}nav{display:flex;flex-wrap:wrap;gap:.3rem}a{color:inherit}
nav a{padding:.65rem;border-radius:.2rem}nav a[aria-current]{background:#d6ba80;color:#081326}
main{overflow-wrap:anywhere;line-height:1.65;padding-bottom:3rem}h1{line-height:1.2;font-size:clamp(1.7rem,5vw,2.6rem)}h2{font-size:1.25rem}section{margin-top:1.6rem}
:focus-visible{outline:2px solid currentColor;outline-offset:2px}
</style></head><body><header><div><strong>ALPINE EYE SECURITY</strong><nav aria-label="Languages">${navigation}</nav></div></header>
<main><h1>${escape(page.title)}</h1><p>${escape(page.state)}</p>${sections}</main></body></html>`;
}

export function privacyResponse(request, env){
  const url=new URL(request.url);
  if(!privacyPublicationReady || env.ALPINE_PRIVACY_PUBLIC!=='true' ||
     url.origin!=='https://security.alpine-eye.com' || url.pathname!=='/datenschutz') return null;
  const headers={
    'Content-Type':'text/html; charset=UTF-8',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    'Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'no-store'
  };
  if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  return new Response(request.method==='HEAD'?null:renderPrivacy(url.searchParams.get('lang')),{headers});
}
