export const zurichFeed = 'https://data.stadt-zuerich.ch/dataset/ssd_spo_badi_aktuell/download/crowd-monitor.csv';
const zurich = {
  name: 'Open Data Zürich · CC0',
  url: 'https://data.stadt-zuerich.ch/dataset/ssd_spo_badi_aktuell',
  adapter: 'zurich',
  method: 'sensor_count',
  quality: 'limited',
  maxAgeMs: 30 * 60_000
};
const pools = [
  ['blaesi','Hallenbad Bläsi'], ['bungertwies','Hallenbad Bungertwies'], ['city','Hallenbad City'],
  ['leimbach','Hallenbad Leimbach'], ['oerlikon','Hallenbad Oerlikon'], ['kaeferberg','Wärmebad Käferberg']
];

const summerPools = [
  ['dolder','Dolder Wellenbad',false], ['au-hoengg','Flussbad Au-Höngg',false],
  ['oberer-letten','Flussbad Oberer Letten'], ['unterer-letten','Flussbad Unterer Letten'],
  ['unterer-letten-flussteil','Flussbad Unterer Letten (Flussteil)',false],
  ['stadthausquai','Frauenbad Stadthausquai'], ['allenmoos','Freibad Allenmoos'],
  ['auhof','Freibad Auhof'], ['heuried','Freibad Heuried'], ['letzigraben','Freibad Letzigraben'],
  ['seebach','Freibad Seebach'], ['hoelzern','Freibad Zwischen den Hölzern'],
  ['schanzengraben','Männerbad Schanzengraben'], ['enge','Seebad Enge',false],
  ['katzensee','Seebad Katzensee',false], ['utoquai','Seebad Utoquai'],
  ['mythenquai','Strandbad Mythenquai'], ['tiefenbrunnen','Strandbad Tiefenbrunnen'],
  ['wollishofen','Strandbad Wollishofen']
];

export const locations = [
  ...[
    ['old-town','Altstadt Winterthur','city-centre'],
    ['neuwiesen','Einkaufszentrum Neuwiesen','mall'],
    ['archhoefe','Archhöfe City-Mall','mall'],
    ['main-station','Winterthur Hauptbahnhof','station']
  ].map(([id,name,category])=>({
    id:'ch-winterthur-'+id,name,city:'Winterthur',region:'Zürich',category,country:'CH',source:null
  })),
  {id:'ch-baden-hot-fountain',name:'Heisser Brunnen Baden',city:'Baden',region:'Aargau',category:'thermal',country:'CH',source:null,
   info:'https://www.baden.ch/de/home/politik-verwaltung/medien/aktuelle-meldungen.html/901/news/11256/newsarchive/1',infoName:'Stadt Baden',additionalInfo:[{name:'DeinBaden',url:'https://www.deinbaden.ch/de/ort/heisse-brunnen'}]},
  {id:'ch-ennetbaden-hot-fountain',name:'Heisser Brunnen Ennetbaden',city:'Ennetbaden',region:'Aargau',category:'thermal',country:'CH',source:null,
   info:'https://www.ennetbaden.ch/freizeit/heisse-brunnen/',infoName:'Gemeinde Ennetbaden',additionalInfo:[{name:'Bagni Popolari',url:'https://bagnopopolare.ch/projekte/heisse-brunnen/'}]},
  {id:'ch-baden-fortyseven',name:'FORTYSEVEN Thermalbad Baden',city:'Baden',region:'Aargau',category:'thermal',country:'CH',source:null,
   official:'https://www.fortyseven.ch/',info:'https://www.fortyseven.ch/kontakt',infoName:'FORTYSEVEN'},
  ...[...pools,...summerPools,['altstetten','Hallenbad Altstetten',false]].map(([id,name,hasSource=true])=>({
    id:'ch-zurich-'+id,name,city:'Zürich',region:'Zürich',category:'pool',country:'CH',source:hasSource?zurich:null,
    official:'https://www.stadt-zuerich.ch/badi-aktuell',infoName:'Stadt Zürich'
  }))
];

export const maxHistoryMs = 24 * 60 * 60_000;
export const refreshMs = 60_000;

function timestamp(value) {
  // Require an explicit timezone. Never interpret an ambiguous local time as UTC.
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-](?:0\d|1\d|2[0-3]):?[0-5]\d)$/.test(value)) return NaN;
  const date = Date.parse(value.slice(0,10)+'T00:00:00Z');
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10)!==value.slice(0,10) || value.slice(11,13)>'23') return NaN;
  return Date.parse(value.replace(' ','T'));
}
const nonnegative = n => Number.isSafeInteger(n) && n>=0;

export function normalizeOccupancy(location, value, now=Date.now()) {
  const source=location.source;
  if (!source || !value || value.method!==source.method ||
      !['aggregated_count','validated_model','sensor_count','operator'].includes(value.method) ||
      !['verified','limited'].includes(source.quality) || !Number.isSafeInteger(source.maxAgeMs) || source.maxAgeMs<=0) return null;
  const observed=timestamp(value.updatedAt);
  if (!Number.isFinite(observed) || observed>now || now-observed>maxHistoryMs) return null;
  const reading={method:source.method,updatedAt:new Date(observed).toISOString()};
  if (value.closed===true) return {...reading,closed:true};
  if (nonnegative(value.visitors)) reading.visitors=value.visitors;
  if (nonnegative(value.capacity) && value.capacity>0) reading.capacity=value.capacity;
  if (typeof value.percent==='number' && Number.isFinite(value.percent) && value.percent>=0 && value.percent<=100) reading.percent=value.percent;
  if ([value.min,value.max,value.uncertainty].every(nonnegative) && value.min<=value.max) {
    Object.assign(reading,{min:value.min,max:value.max,uncertainty:value.uncertainty});
  }
  return ['visitors','percent','min'].some(key=>Object.hasOwn(reading,key)) ? reading : null;
}

// Person counts and estimates have different semantics. No percentage-to-count
// conversion without an explicitly reviewed concurrent-capacity denominator.
export function occupancyPresentation(location, reading) {
  if (!reading || reading.closed) return {kind:'none'};
  const method=reading.method;
  const count=nonnegative(reading.visitors) && ['sensor_count','aggregated_count'].includes(method);
  const range=nonnegative(reading.min) && nonnegative(reading.max) && reading.min<=reading.max;
  const cap=nonnegative(reading.capacity) && reading.capacity>0 ? reading.capacity : undefined;
  const percent=location.source?.percentBasis==='concurrent_people' && cap!==undefined &&
    typeof reading.percent==='number' && Number.isFinite(reading.percent) &&
    reading.percent>=0 && reading.percent<=100 ? reading.percent : undefined;
  if (count) return {kind:method, visitors:reading.visitors, percent};
  if (method==='validated_model' && range) return {kind:'estimate',min:reading.min,max:reading.max,percent};
  // Only a source reviewed to measure people present relative to its capacity
  // can support this coarse conversion. The tolerance must be reviewed too.
  const tolerance=location.source?.percentTolerancePoints;
  if (method==='operator' && location.source?.percentBasis==='concurrent_people' &&
      cap!==undefined && percent!==undefined && Number.isFinite(tolerance) && tolerance>0 && tolerance<=100) {
    return {kind:'estimate',min:Math.floor(cap*Math.max(0,percent-tolerance)/100),
      max:Math.ceil(cap*(Math.min(100,percent+tolerance)/100)),percent};
  }
  return {kind:'none',percent};
}

export function occupancyStatus(location, entry, last, now=Date.now()) {
  if (!location.source) return location.official ? 'external' : 'info';
  if (last && now-Date.parse(last.updatedAt)<=maxHistoryMs) {
    if (entry?.state==='ok' && now-Date.parse(last.updatedAt)<location.source.maxAgeMs) {
      return last.closed ? 'closed' : 'fresh';
    }
    if (entry) return 'stale';
  }
  return entry?.state==='error' ? 'error' : entry ? 'missing' : 'loading';
}

export function occupancyLevel(source, percent) {
  const limits=source?.thresholds;
  if (!Number.isFinite(percent) || percent<0 || percent>100 || !Array.isArray(limits) || limits.length!==3 ||
      !limits.every(n=>Number.isFinite(n)) || !(0<limits[0] && limits[0]<limits[1] && limits[1]<limits[2] && limits[2]<=100)) return 'unknown';
  return ['low','medium','high','veryHigh'][limits.filter(limit=>percent>=limit).length];
}

// The city publishes a comma/semicolon-delimited header and double-quoted fields.
function csvRows(text) {
  const first=text.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
  const separator=first.includes(';') ? ';' : ',';
  const rows=[];
  let row=[], field='', quoted=false, endedQuote=false;
  for (let i=0;i<text.length;i++) {
    const char=text[i];
    if (i===0 && char==='\uFEFF') continue;
    if (quoted) {
      if (char!=='"') field+=char;
      else if (text[i+1]==='"') {field+='"';i++;}
      else {quoted=false;endedQuote=true;}
    } else if (char===separator || char==='\n' || char==='\r') {
      row.push(field);
      field='';
      endedQuote=false;
      if (char!==separator) {
        if(row.some(Boolean)) rows.push(row);
        row=[];
        if (char==='\r' && text[i+1]==='\n') i++;
      }
    } else if (char==='"' && !field && !endedQuote) quoted=true;
    else if (char==='"' || endedQuote) throw Error('invalid CSV quoting');
    else field+=char;
  }
  if (quoted) throw Error('unterminated CSV field');
  if (field || row.length) rows.push([...row,field]);
  return rows;
}

const nameKey = value => value.normalize('NFC').trim().toLocaleLowerCase('de-CH');

export function parseZurichReadings(text, now=Date.now()) {
  const [header,...rows]=csvRows(text);
  const names=['name','retrievaltime','currentfill','uid'];
  const columns=names.map(name=>header?.indexOf(name)??-1);
  if (columns.includes(-1)) throw Error('missing Zürich feed columns');
  const registered=new Map(locations.filter(place=>place.source?.adapter==='zurich')
    .map(place=>[nameKey(place.name),place]));
  const result=Object.create(null);
  for (const row of rows) {
    if (row.length!==header.length) continue;
    const [name,updatedAt,fill,uid]=columns.map(column=>row[column].trim());
    const location=registered.get(nameKey(name));
    if (!location || !uid || !/^\d+$/.test(fill)) continue;
    const reading=normalizeOccupancy(location,{updatedAt,visitors:Number(fill),method:zurich.method},now);
    if (reading && (!result[location.id] || reading.updatedAt>result[location.id].updatedAt)) result[location.id]=reading;
  }
  return result;
}

export async function withTimeout(ms, run) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),ms);
  try { return await run(controller.signal); }
  finally { clearTimeout(timer); }
}

const zurichDownloadProxy='https://proxy-server.datopian.com';
const zurichDownloadStorage='https://83025b28472d6aa2bf5ae59f3724aa78.eu.r2.cloudflarestorage.com';
const zurichOrigins = new Set([
  'https://data.stadt-zuerich.ch',
  'https://ckan-prod.zurich.datopian.com',
  zurichDownloadProxy
]);

export async function fetchZurichCsv(fetcher=fetch, signal){
  let url=new URL(zurichFeed);
  for(let attempt=0;attempt<4;attempt++){
    const response=await fetcher(url.href,{redirect:'manual',signal,headers:{Accept:'text/csv'}});
    if(response.status>=300 && response.status<400){
      const target=response.headers.get('location');
      await response.body?.cancel();
      if(!target) throw Error('Zürich feed redirect without a destination.');
      const previous=url.origin;
      url=new URL(target,url);
      const storageRedirect=previous===zurichDownloadProxy && url.origin===zurichDownloadStorage;
      if((!zurichOrigins.has(url.origin)&&!storageRedirect)||url.username||url.password){
        throw Error('Zürich feed redirects to an unverified origin: '+url.origin);
      }
      continue;
    }
    if(!response.ok) throw Error('Zürich CSV request failed (HTTP '+response.status+').');
    const text=await response.text();
    if(text.length>150_000) throw Error('Zürich CSV exceeds the adapter limit.');
    return text;
  }
  throw Error('Too many Zürich feed redirects.');
}

export function createOccupancyService(fetcher=fetch, clock=Date.now) {
  let cityCache, pending;
  async function city() {
    if (cityCache && clock()<cityCache.expires) return cityCache;
    if (!pending) {
      pending=withTimeout(5500,async signal=>{
        const text=await fetchZurichCsv(fetcher,signal);
        return {state:'ok',readings:parseZurichReadings(text,clock()),expires:clock()+60_000};
      }).catch(()=>({state:'error',readings:{},expires:clock()+15_000})).then(value=>{
        cityCache=value;
        return value;
      }).finally(()=>{pending=null;});
    }
    return pending;
  }

  return async function occupancyResponse(binding) {
    const registered=locations.filter(location=>location.source);
    const cityResult=await city();
    const entries=await Promise.all(registered.map(async location=>{
      if (location.source.adapter==='zurich') {
        const reading=cityResult.readings[location.id];
        return [location.id,reading ? {state:'ok',reading} : {state:cityResult.state==='error'?'error':'missing'}];
      }
      try {
        const reading=await withTimeout(5000,async signal=>{
          const response=await binding.fetch('https://occupancy.internal/readings/'+location.id,{redirect:'error',signal});
          if (!response.ok) throw Error('provider unavailable');
          return normalizeOccupancy(location,await response.json(),clock());
        });
        return [location.id,reading?{state:'ok',reading}:{state:'missing'}];
      } catch {return [location.id,{state:'error'}];}
    }));
    return Response.json({version:2,entries:Object.fromEntries(entries)},{headers:{'Cache-Control':'private, no-store'}});
  };
}
