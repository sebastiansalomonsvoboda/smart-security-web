// Public-source checks with synthetic, fixed queries. No credentials.
import {visitorFeed} from '../staging/visitor-feeds.mjs';

const host='https://security.alpine-eye.com';
const news=new URLSearchParams({q:'"Winterthur" (Polizei OR Brand OR Unfall OR Warnung) when:7d',hl:'de-CH',gl:'CH',ceid:'CH:de'});
const checks=[
  ['Open-Meteo','/api/v139/places?provider=open-meteo&lang=de&q=London',async response=>{
    const data=await response.json();
    return data.results?.filter(place=>place.country_code==='GB'&&/london/i.test(place.name)).length;
  }],
  ['Photon','/api/v139/places?provider=photon&lang=en&q=London',async response=>{
    const data=await response.json();
    return data.features?.filter(place=>place.properties?.countrycode==='GB'&&/london/i.test(place.properties?.name)).length;
  }],
  ['Google News RSS','/api/news-rss?'+news,async response=>{
    const xml=await response.text();
    return /<rss[\s>]/i.test(xml)&&/<channel[\s>]/i.test(xml)?(xml.match(/<item[\s>]/gi)||[]).length:null;
  }],
  ['RSS2JSON','/api/news-rss?'+news+'&source=rss2json',async response=>{
    const data=await response.json();
    return data.status==='ok'&&Array.isArray(data.items)?data.items.length:null;
  }],
  ['Published country feed','/api/news-rss?source=published',async response=>{
    const data=await response.json();
    const age=Date.now()-Date.parse(data.fetched_at);
    return data.version===1&&age>=-3600000&&age<=86400000&&data.countries?.CH
      ?Object.keys(data.countries).length:null;
  }]
];
const values=await Promise.all(checks.map(async([name,path,count])=>{
  let sourceStatus='unreachable';
  try{
    const request=new Request(host+path);
    const response=await visitorFeed(request,new URL(request.url),async(target,options)=>{
      const upstream=await fetch(target,options);
      sourceStatus=String(upstream.status);
      return upstream;
    });
    const items=response.ok?await count(response):null;
    console.log(name+': upstream '+sourceStatus+', '+(Number.isInteger(items)?items+' matching records':'no valid feed'));
    return items;
  }catch{
    console.log(name+': upstream '+sourceStatus+', no valid feed');
    return null;
  }
}));
if(!values.slice(0,2).some(value=>value>0)||!(values[4]>0)){
  console.error('Required public source checks did not pass. Protected release remains gated.');
  process.exitCode=1;
}
if(!values.slice(2,4).some(Number.isInteger)){
  console.log('::warning::Live RSS providers unavailable in the probe. The published country feed was verified.');
}
