import {readFileSync,appendFileSync} from 'node:fs';
import {visitorFeed} from '../staging/visitor-feeds.mjs';

const destinations=[
  ['Zürich','CH',47.38,8.54],['London','GB',51.51,-0.13],['Paris','FR',48.86,2.35],
  ['Dubai','AE',25.20,55.27],['New York','US',40.71,-74.01],['Bangkok','TH',13.76,100.50],
  ['Tokyo','JP',35.68,139.69],['Singapore','SG',1.29,103.85],['Cape Town','ZA',-33.92,18.42],
  ['Sydney','AU',-33.87,151.21],['Faro','PT',37.02,-7.93],['Lusaka','ZM',-15.42,28.28]
];
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const embedded=JSON.parse(html.match(/^window\.SS_DATA=(.*);$/m)[1]);
const countries=embedded.countries.countries;
const advisories=read('multi-advisories.json');
const news=read('news.json');
const origin='https://security.alpine-eye.com';
const source=(path,params)=> {
  const target=new URL(path+'?'+new URLSearchParams(params),origin);
  return visitorFeed(new Request(target),target,fetch);
};

async function verifyPlace(city,code,lat,lon){
  for(const provider of ['open-meteo','photon']){
    const response=await source('/api/v139/places',{provider,q:city,lang:'en'});
    if(!response.ok) continue;
    const data=await response.json();
    const places=provider==='photon'?(data.features??[]).map(item=>({
      country_code:item.properties?.countrycode, latitude:item.geometry?.coordinates?.[1],longitude:item.geometry?.coordinates?.[0]
    })):(data.results??[]);
    const near=places.some(item=>item.country_code?.toUpperCase()===code&&
      Math.abs(item.latitude-lat)<0.35&&Math.abs(item.longitude-lon)<0.35);
    if(near) return provider;
  }
  return 'FAILED';
}
const lines=['| Destination | ISO | Live geocoder | Emergency record verified | National advisory | Packaged country news |',
  '| --- | --- | --- | --- | --- | --- |'];
let failed=false;
for(const [city,code,lat,lon] of destinations){
  const provider=await verifyPlace(city,code,lat,lon);
  failed ||= provider==='FAILED';
  const country=countries.find(item=>item.code===code);
  const emergency=country?.emergency_verified===true&&!!country.source;
  const advisory=Object.values(advisories.sources).some(source=>!!source.countries?.[code]?.url);
  lines.push('| '+[city,code,provider,emergency,advisory,!!news.countries?.[code]].join(' | ')+' |');
  if(process.env.GITHUB_ACTIONS)console.log('::notice title=Travel sources::'+[city,code,provider,emergency,advisory,!!news.countries?.[code]].join(' / '));
}
const headers={'User-Agent':'Alpine Eye Security (https://security.alpine-eye.com)',Accept:'application/geo+json'};
async function nws(path){
  const response=await fetch(new URL(path,'https://api.weather.gov'),{headers,redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('NWS HTTP '+response.status);
  return response.json();
}
try{
  const point=await nws('/points/40.7128,-74.0060');
  const forecast=new URL(point.properties.forecast);
  if(forecast.origin!=='https://api.weather.gov'||!/^\/gridpoints\/[A-Z]+\/\d+,\d+\/forecast$/.test(forecast.pathname))throw Error('NWS grid response');
  const forecastData=await nws(forecast.pathname);
  const periods=forecastData.properties.periods;
  const upcoming=periods.filter(p=>Number.isFinite(p.temperature)&&['F','C'].includes(p.temperatureUnit)&&
    Number.isFinite(Date.parse(p.startTime))&&Date.parse(p.endTime)>Date.now());
  if(!upcoming.length) throw Error('NWS numeric forecast absent');
  const {temperature,temperatureUnit,startTime}=upcoming[0];
  lines.push('', 'NWS New York numeric forecast: '+temperature+' °'+temperatureUnit+' at '+new Date(startTime).toISOString()+'.');
  const response=await source('/api/news-rss',{source:'nws',lat:'40.713',lon:'-74.006'});
  const alerts=await response.json();
  if(!response.ok||alerts.type!=='FeatureCollection'||!Array.isArray(alerts.features)) throw Error('NWS alert feed HTTP '+response.status);
  lines.push('NWS point alerts: valid response, '+alerts.features.length+' active entries at retrieval.');
}catch(error){
  failed=true;
  lines.push('NWS check failed: '+error.message);
}
for(const host of ['security.alpine-eye.com','v138-test.alpine-eye.com']){
  try{
    const response=await fetch('https://'+host+'/app',{redirect:'manual',signal:AbortSignal.timeout(10000)});
    const location=response.headers.get('location');
    const challenged=response.status>=300&&response.status<400&&!!location&&
      new URL(location).protocol==='https:'&&new URL(location).hostname.endsWith('.cloudflareaccess.com');
    failed ||= !challenged;
    lines.push(host+' anonymous /app: HTTP '+response.status+', Access challenge '+challenged+'.');
    await response.body?.cancel();
  }catch{
    failed=true;
    lines.push(host+' anonymous probe unavailable.');
  }
}
const report=lines.join('\n')+'\n';
console.log(report);
if(process.env.GITHUB_ACTIONS){
  for(const line of lines.filter(line=>line&&!line.startsWith('|'))) console.log('::notice title=Read-only LIVE proof::'+line.replace(/[\r\n]/g,' '));
}
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report);
if(failed)process.exitCode=1;
