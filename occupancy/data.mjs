export const locations = [
  {id:'ch-baden-hot-fountain',name:'Heisser Brunnen Baden',city:'Baden',country:'CH',source:null,
   info:'https://www.baden.ch/de/home/politik-verwaltung/medien/aktuelle-meldungen.html/901/news/11256/newsarchive/1',infoName:'Stadt Baden',additionalInfo:[{name:'DeinBaden',url:'https://www.deinbaden.ch/de/ort/heisse-brunnen'}]},
  {id:'ch-ennetbaden-hot-fountain',name:'Heisser Brunnen Ennetbaden',city:'Ennetbaden',country:'CH',source:null,
   info:'https://www.ennetbaden.ch/freizeit/heisse-brunnen/',infoName:'Gemeinde Ennetbaden',additionalInfo:[{name:'Bagni Popolari',url:'https://bagnopopolare.ch/projekte/heisse-brunnen/'}]},
  {id:'ch-baden-fortyseven',name:'FORTYSEVEN Thermalbad Baden',city:'Baden',country:'CH',source:null,
   official:'https://www.fortyseven.ch/',info:'https://www.fortyseven.ch/kontakt',infoName:'FORTYSEVEN'}
];

// Source metadata is reviewed in code. The feed cannot enable a location or choose a source.
export function normalizeOccupancy(location, value, now=Date.now()) {
  const source=location.source;
  if (!source || !value || value.method!==source.method ||
      !['aggregated_count','validated_model'].includes(value.method) ||
      !['verified','limited'].includes(source.quality)) return null;
  const integers=[value.min,value.max,value.uncertainty];
  if (!integers.every(n=>Number.isSafeInteger(n) && n>=0) || value.min>value.max) return null;
  if (typeof value.updatedAt!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value.updatedAt)) return null;
  const updated=Date.parse(value.updatedAt);
  const canonical=value.updatedAt.includes('.')?value.updatedAt:value.updatedAt.replace('Z','.000Z');
  if (!Number.isFinite(updated) || new Date(updated).toISOString()!==canonical || updated>now || !Number.isSafeInteger(source.maxAgeMs) ||
      source.maxAgeMs<=0 || now-updated>source.maxAgeMs) return null;
  return {min:value.min,max:value.max,uncertainty:value.uncertainty,method:value.method,updatedAt:value.updatedAt};
}

// Public operator display: relative percentage, not a person count or measurement timestamp.
export function parseOperatorPercent(html) {
  const text=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&shy;|&#173;|\u00ad/gi,'');
  const matches=[...text.matchAll(/\b(\d{1,3})\s*%\s*Besucher\s*-?\s*aufkommen\b/gi)].map(m=>Number(m[1]));
  return matches.length && matches.every(n=>n===matches[0]&&n<=100) ? matches[0] : null;
}
export async function operatorReading(fetcher=fetch) {
  try {
    const response=await fetcher('https://www.fortyseven.ch/',{redirect:'error',signal:AbortSignal.timeout(5000),headers:{Accept:'text/html'}});
    if(!response.ok) return null;
    const percent=parseOperatorPercent(await response.text());
    return percent===null?null:{percent,retrievedAt:new Date().toISOString()};
  } catch {return null;}
}
export async function occupancyResponse(binding) {
  const active=locations.filter(location=>location.source);
  const readings=await Promise.allSettled(active.map(async location=>{
    const response=await binding.fetch('https://occupancy.internal/readings/'+location.id,{
      redirect:'error',signal:AbortSignal.timeout(5000)
    });
    return response.ok ? normalizeOccupancy(location,await response.json()) : null;
  }));
  const operator=await operatorReading();
  const result=Object.fromEntries(active.flatMap((location,index)=>{
    const result=readings[index];
    return result.status==='fulfilled' && result.value ? [[location.id,result.value]] : [];
  }));
  if(operator) result.operatorFortyseven=operator;
  return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});
}
