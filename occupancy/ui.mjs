import {locations,normalizeOccupancy} from './data.mjs?v=136';

const labels={
  de:['Mehr','Besucherauslastung','Besucherbereich','Unsicherheit','Datenquelle','Stand','Datenqualität','Keine freigegebenen Daten','Keine Angabe','Offizielle Auslastungsanzeige öffnen','Aggregierte Zählung','Empirisch validierte Prognose','Personen','Geprüft','Eingeschränkt'],
  en:['More','Visitor occupancy','Visitor range','Uncertainty','Data source','Updated','Data quality','No authorised data','Unavailable','Open official occupancy display','Aggregated count','Empirically validated forecast','people','Verified','Limited'],
  fr:['Plus','Fréquentation','Fourchette de visiteurs','Incertitude','Source','Mise à jour','Qualité des données','Aucune donnée autorisée','Indisponible','Ouvrir l’indicateur officiel','Comptage agrégé','Prévision validée empiriquement','personnes','Vérifiée','Limitée'],
  it:['Altro','Affluenza','Intervallo di visitatori','Incertezza','Fonte','Aggiornamento','Qualità dei dati','Nessun dato autorizzato','Non disponibile','Apri l’indicatore ufficiale','Conteggio aggregato','Previsione validata empiricamente','persone','Verificata','Limitata']
};

const displayCopy={
  de:{inactive:'Keine Live-Messung verbunden',active:'Live-Messung konfiguriert',explain:'Nur bestätigte Messwerte werden angezeigt. Fehlende Zahlen bedeuten nicht, dass der Ort leer ist.',info:'Offizielle Standortinformationen',external:'Auslastung beim Betreiber ansehen',externalHint:'Die Therme zeigt die Auslastung auf ihrer eigenen Website. Kein direkter Live-Datenabruf in ALPINE EYE.',liveview:'Zu LIVE VIEW · Webcams',notConnected:'Nicht angebunden',pending:'Messwert fehlt'},
  en:{inactive:'No live measurement connected',active:'Live measurement configured',explain:'Only confirmed measurements are shown. Missing numbers do not mean the location is empty.',info:'Official location information',external:'View occupancy on the operator website',externalHint:'The thermal bath displays occupancy on its own website. No direct live feed in ALPINE EYE.',liveview:'Open LIVE VIEW · webcams',notConnected:'Not connected',pending:'Measurement unavailable'},
  fr:{inactive:'Aucune mesure en direct connectée',active:'Mesure en direct configurée',explain:'Seules les mesures confirmées sont affichées. Une valeur manquante ne signifie pas que le lieu est vide.',info:'Informations officielles du lieu',external:'Voir la fréquentation chez l’exploitant',externalHint:'Les thermes affichent la fréquentation sur leur site. Aucun flux direct dans ALPINE EYE.',liveview:'Ouvrir LIVE VIEW · webcams',notConnected:'Non connecté',pending:'Mesure indisponible'},
  it:{inactive:'Nessuna misurazione in diretta collegata',active:'Misurazione in diretta configurata',explain:'Vengono mostrate solo misurazioni confermate. Un dato mancante non significa che il luogo sia vuoto.',info:'Informazioni ufficiali sul luogo',external:'Visualizza l’affluenza sul sito del gestore',externalHint:'Le terme mostrano l’affluenza sul proprio sito. Nessun flusso diretto in ALPINE EYE.',liveview:'Apri LIVE VIEW · webcam',notConnected:'Non collegato',pending:'Misurazione non disponibile'}
};
const directoryCopy={
  de:{search:'Ort, Standort oder Land suchen',results:'Standorte',none:'Keine passenden Standorte',external:'Externe Auslastungsanzeige',info:'Standortinfo · keine Live-Zahlen',feed:'Live-Datenquelle konfiguriert',sources:'Quellen',hint:'Aktuelle Auslastung auf der Betreiberwebsite. Kein direkter Live-Datenabruf in ALPINE EYE.'},
  en:{search:'Search place, city or country',results:'locations',none:'No matching locations',external:'External occupancy display',info:'Location info · no live counts',feed:'Live data source configured',sources:'Sources',hint:'Current occupancy on the operator website. No direct live feed in ALPINE EYE.'},
  fr:{search:'Rechercher un lieu, une ville ou un pays',results:'lieux',none:'Aucun lieu correspondant',external:'Indicateur externe',info:'Informations · aucun comptage en direct',feed:'Source de données configurée',sources:'Sources',hint:'Fréquentation actuelle sur le site de l’exploitant. Aucun flux direct dans ALPINE EYE.'},
  it:{search:'Cerca luogo, città o paese',results:'luoghi',none:'Nessun luogo corrispondente',external:'Indicatore esterno',info:'Informazioni · nessun conteggio in diretta',feed:'Fonte dati configurata',sources:'Fonti',hint:'Affluenza attuale sul sito del gestore. Nessun flusso diretto in ALPINE EYE.'}
};
const trackerCSS=`
.ss-occupancy .ss-occupancy-summary{padding:14px;margin:12px 0;border:1px solid #a38b58;border-radius:12px;overflow-wrap:anywhere}
.ss-occupancy .ss-occupancy-summary p{margin:.4em 0}
.ss-occupancy .ss-occupancy-card{margin:12px 0;border-inline-start:3px solid #d6ba80;padding:14px;min-width:0;overflow-wrap:anywhere}
.ss-occupancy .ss-occupancy-card h2{font-size:1.05rem;margin:0 0 4px}
.ss-occupancy .ss-occ-reading{font-size:1.65rem;font-weight:700;margin:8px 0 2px;line-height:1.25}
.ss-occupancy .ss-occ-status{font-size:.85rem;margin:0 0 10px}
.ss-occupancy .ss-occupancy-card dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:5px 10px;margin:10px 0}
.ss-occupancy .ss-occupancy-card dd{margin:0;overflow-wrap:anywhere}
.ss-occupancy .ss-occupancy-card a{display:flex;align-items:center;min-height:44px;text-decoration:underline;overflow-wrap:anywhere}
.ss-occupancy .ss-occ-directory input{width:100%;min-width:0;min-height:44px;padding:10px;border:1px solid #a38b58;border-radius:10px;background:white;color:#081326}
.ss-occupancy .ss-occ-directory label{display:block;font-weight:600;margin-bottom:6px}
.ss-occupancy .ss-occ-country-title{font-size:1rem;margin:18px 0 6px}
.ss-occupancy .ss-occ-city-title{font-size:.9rem;margin:12px 0 4px;color:#45546a}
.ss-occupancy .ss-occ-directory .ss-occupancy-card{margin:6px 0;padding:0}
.ss-occupancy .ss-occ-directory summary{min-height:44px;padding:10px 12px;cursor:pointer;overflow-wrap:anywhere}
.ss-occupancy .ss-occ-directory summary h2{display:inline;font-size:1rem}
.ss-occupancy .ss-occ-tag{display:block;font-size:.8rem;margin:4px 0 0 16px;color:#45546a}
.ss-occupancy .ss-occ-body{padding:0 12px 12px}
.ss-occupancy .ss-occ-directory [hidden]{display:none!important}
.ss-occupancy .ss-occ-external{border:1px solid #a38b58;border-radius:8px;padding:8px;margin:10px 0 4px}
.ss-occupancy .ss-occupancy-summary{padding:8px 10px;margin:6px 0;font-size:.82rem}
.ss-occupancy .ss-occ-directory label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ss-occupancy .ss-occ-country-title{margin:10px 0 3px}
.ss-occupancy .ss-occ-city-title{margin:6px 0 3px}
.ss-occupancy .ss-occ-directory summary{padding:8px 10px}
.ss-occupancy .ss-occ-body{padding:0 10px 8px;font-size:.85rem}
.ss-occupancy .ss-occ-body h3{font-size:.85rem;margin:6px 0 0}
.ss-occupancy .ss-occ-body p{margin:4px 0}
.ss-occupancy .ss-occ-body a{font-size:.85rem;min-height:44px;padding:4px 0;margin:0;border:0}
.ss-occupancy .ss-occ-reading{font-size:1.3rem}
.ss-occupancy .ss-occ-band{height:8px;border-radius:5px;background:#e6e8eb;position:relative;margin:6px 0}
.ss-occupancy .ss-occ-band span{position:absolute;height:100%;border-radius:5px;background:#b69a60}
.ss-occupancy .ss-occ-band[hidden]{display:none}
.ss-occupancy .ss-occ-directory .ss-occupancy-card{margin:4px 0;border-radius:10px}
.ss-occupancy .ss-occ-directory .ss-occupancy-card>summary{padding:8px 10px}
.ss-occupancy .ss-occ-directory .ss-occupancy-card>summary h2{font-size:.95rem}
.ss-occupancy .ss-occ-directory .ss-occ-tag{margin:2px 0 0 14px;font-size:.76rem}
.ss-occupancy .ss-occ-directory .ss-occ-reading{margin:4px 0 0 14px;font-size:1.4rem}
.ss-occupancy .ss-occ-directory .ss-occ-status{margin:2px 0 0 14px;font-size:.76rem}
.ss-occupancy .ss-occ-directory .ss-occ-band{margin:5px 0 4px 14px;height:8px}
.ss-occupancy .ss-occ-directory .ss-occ-body{padding:0 10px 5px 24px}
.ss-occupancy .ss-occ-directory .ss-occ-body a{min-height:36px}
.ss-occupancy .ss-occ-nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}
.ss-occupancy .ss-occ-nav button{flex:1;min-height:44px;margin:0}
.ss-occupancy .ss-occ-summary-note{font-size:.75rem;color:#45546a;margin:4px 0}
.ss-occupancy .ss-occ-directory [hidden]{display:none!important}
`;
function linkTo(parent,url,text,cls) {
  const link=add(parent,'a',text);
  link.href=url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  if(cls) link.className=cls;
  return link;
}

function add(parent,tag,text) {
  const child=document.createElement(tag);
  child.textContent=text;
  parent.append(child);
  return child;
}

const mountedRoots = new WeakSet();

async function mount(root, language) {
  if (!root || mountedRoots.has(root)) return;
  mountedRoots.add(root);
  const lang=Object.hasOwn(labels,language)?language:'en';
  const [back,subtitle,range,uncertainty,source,updated,quality,unapproved,missing,official,count,forecast,people,verified,limited]=labels[lang];
  const copy=displayCopy[lang];
  const style=add(root,'style',trackerCSS);
  const number=new Intl.NumberFormat(lang);
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'});
  const nav=add(root,'nav','');
  nav.className='ss-occ-nav';
  const button=add(nav,'button',back);
  button.type='button';
  button.className='back';
  button.dataset.go='more';
  add(root,'h1','LIVE TRACKER');
  add(root,'p',subtitle).className='ss-occ-summary-note';
  const summary=add(root,'section','');
  summary.className='ss-occupancy-summary';
  add(summary,'p',copy.explain);
  const cameraButton=add(nav,'button',copy.liveview);
  cameraButton.type='button';
  cameraButton.className='btn soft';
  cameraButton.dataset.go='liveview';

  const dir=directoryCopy[lang];
  const directory=add(root,'section','');
  directory.className='ss-occ-directory';
  const label=add(directory,'label',dir.search);
  label.htmlFor='ss-occ-search';
  const search=add(directory,'input','');
  search.id='ss-occ-search';
  search.type='search';
  search.placeholder=dir.search;
  const resultCount=add(directory,'p','');
  resultCount.setAttribute('role','status');
  const empty=add(directory,'p',dir.none);
  const countries=new Map();
  const regions=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([lang],{type:'region'}):null;
  const collator=new Intl.Collator(lang);
  const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(lang);
  const countryName=location=>regions?.of(location.country) ?? location.country;
  const ordered=[...locations].sort((a,b)=>collator.compare(countryName(a),countryName(b))||
    collator.compare(a.city,b.city)||collator.compare(a.name,b.name));
  const sectionsById=new Map();
  ordered.forEach(location=>{
    if (!countries.has(location.country)) {
      const group=add(directory,'section','');
      const heading=add(group,'h2',countryName(location));
      heading.className='ss-occ-country-title';
      countries.set(location.country,{group,cities:new Map()});
    }
    const country=countries.get(location.country);
    if (!country.cities.has(location.city)) {
      const group=add(country.group,'section','');
      const heading=add(group,'h3',location.city);
      heading.className='ss-occ-city-title';
      country.cities.set(location.city,{group,cards:[]});
    }
    const city=country.cities.get(location.city);
    const card=add(city.group,'details','');
    card.className='panel ss-occupancy-card';
    const title=add(card,'summary','');
    add(title,'h2',location.name);
    const tag=add(title,'span',location.source?dir.feed:location.official?dir.external:dir.info);
    tag.className='ss-occ-tag';
    const body=add(card,'div','');
    body.className='ss-occ-body';
    city.cards.push(card);
    const reading=add(title,'p','—');
    reading.className='ss-occ-reading';
    const status=add(title,'p',location.source?copy.pending:copy.notConnected);
    status.className='ss-occ-status';
    reading.setAttribute('aria-label',range+': '+missing);
    const details=add(body,'dl','');
    details.hidden=!location.source;
    reading.hidden=!location.source;
    status.hidden=!location.source;
    const band=add(title,'div','');
    band.className='ss-occ-band'; band.hidden=true;
    band.setAttribute('aria-hidden','true');
    const interval=add(band,'span','');
    const fields=[range,uncertainty,source,updated,quality].map(label=>{
      add(details,'dt',label);
      return add(details,'dd',missing);
    });
    if (location.source) fields[2].textContent=location.source.name;
    fields[4].textContent=location.source ? missing : unapproved;
    add(body,'h3',dir.sources);
    if (location.source?.url) linkTo(body,location.source.url,location.source.name+' ↗');
    if (location.official) {
      linkTo(body,location.official,location.infoName+' · '+dir.external+' ↗','ss-occ-external');
      if(location.id!=='ch-baden-fortyseven') add(body,'p',dir.hint);
    }
    if (location.info && !location.official) linkTo(body,location.info,location.infoName+' ↗');
    for(const entry of location.additionalInfo||[]) linkTo(body,entry.url,entry.name+' ↗');
    sectionsById.set(location.id,{fields,reading,status,card,tag,location,band,interval});
  });
  const sections=locations.map(location=>sectionsById.get(location.id));
  function filter(){
    const query=fold(search.value).trim().split(/\s+/).filter(Boolean);
    let shown=0;
    for (const {location,card} of sections) {
      const haystack=fold([location.name,location.city,location.country,countryName(location)].join(' '));
      card.hidden=!query.every(word=>haystack.includes(word));
      if(!card.hidden) shown++;
    }
    for(const country of countries.values()){
      for(const city of country.cities.values()) city.group.hidden=city.cards.every(card=>card.hidden);
      country.group.hidden=[...country.cities.values()].every(city=>city.group.hidden);
    }
    resultCount.textContent=number.format(shown)+' / '+number.format(locations.length)+' '+dir.results;
    empty.hidden=shown!==0;
  }
  search.addEventListener('input',filter);
  filter();

  const operatorSection=sectionsById.get('ch-baden-fortyseven');
  const operatorLabel={de:'Betreiberangabe · Abruf',en:'Operator display · retrieved',fr:'Indication exploitant · consultée',it:'Indicazione gestore · consultata'}[lang];
  operatorSection.reading.hidden=false;
  operatorSection.status.hidden=false;
  operatorSection.status.textContent=copy.pending;
  operatorSection.tag.textContent=dir.external;

  async function refresh() {
    if (!root.isConnected) return;
    let values;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),7000);
    try {
      const response=await fetch('/api/occupancy',{cache:'no-store',signal:controller.signal});
      if (response.ok) values=await response.json();
    } catch { /* A failed refresh clears old values. */ }
    finally { clearTimeout(timeout); }
    if (!root.isConnected) return;
    let nextRefresh=60000;
    const op=values?.operatorFortyseven;
    const valid=Number.isInteger(op?.percent)&&op.percent>=0&&op.percent<=100&&Number.isFinite(Date.parse(op.retrievedAt))&&Date.now()-Date.parse(op.retrievedAt)>=0&&Date.now()-Date.parse(op.retrievedAt)<300000;
    const o=operatorSection;
    o.reading.textContent=valid?number.format(op.percent)+' %':'—';
    o.reading.setAttribute('aria-label',o.reading.textContent);
    o.status.textContent=valid?operatorLabel+' '+date.format(new Date(op.retrievedAt)):copy.pending;
    o.tag.textContent=dir.external;
    o.band.hidden=!valid;
    o.interval.style.left='0%';
    o.interval.style.width=valid?op.percent+'%':'0%';
    locations.forEach((location,index)=>{
      if (!location.source) return;
      const {fields,reading:headline,status,tag,band,interval}=sections[index];
      const reading=normalizeOccupancy(location,values?.[location.id]);
      if (!reading) {
        for (const field of [0,1,3,4]) fields[field].textContent=missing;
        headline.textContent='—';
        headline.setAttribute('aria-label',range+': '+missing);
        status.textContent=copy.pending;
        tag.textContent=copy.pending;
        band.hidden=true;
        return;
      }
      fields[0].textContent=number.format(reading.min)+'–'+number.format(reading.max)+' '+people;
      headline.textContent=number.format(Math.round((reading.min+reading.max)/2))+' ± '+number.format(reading.uncertainty)+' '+people;
      const scale=Math.max(1,reading.max+reading.uncertainty);
      interval.style.left=(100*reading.min/scale)+'%';
      interval.style.width=(100*(reading.max-reading.min)/scale)+'%';
      band.hidden=false;
      headline.setAttribute('aria-label',range+': '+fields[0].textContent);
      status.textContent=reading.method==='aggregated_count'?count:forecast;
      tag.textContent=fields[0].textContent+' · '+status.textContent;
      fields[1].textContent='±'+number.format(reading.uncertainty)+' '+people;
      fields[3].textContent=date.format(new Date(reading.updatedAt));
      fields[4].textContent=(location.source.quality==='verified'?verified:limited)+' · '+
        (reading.method==='aggregated_count'?count:forecast);
      const remaining=Date.parse(reading.updatedAt)+location.source.maxAgeMs-Date.now();
      nextRefresh=Math.min(nextRefresh,Math.max(1,remaining));
    });
    setTimeout(()=>{
      if (!root.isConnected) return;
      if (!valid || Date.now()-Date.parse(op.retrievedAt)>=300000) {
        operatorSection.reading.textContent='—';
        operatorSection.tag.textContent=dir.external;
        operatorSection.status.textContent=copy.pending;
        operatorSection.band.hidden=true;
      }
      sections.forEach(({fields,reading:headline,status,tag,band},index)=>{
        const location=locations[index];
        if (location.source && !normalizeOccupancy(location,values?.[location.id])) {
          for (const field of [0,1,3,4]) fields[field].textContent=missing;
          headline.textContent='—';
          headline.setAttribute('aria-label',range+': '+missing);
          status.textContent=copy.pending;
          tag.textContent=copy.pending;
          band.hidden=true;
        }
      });
      refresh();
    },nextRefresh);
  }
  await refresh();
}

window.ssOccupancy={mount};
const pending=document.querySelector('[data-occupancy]');
if (pending) mount(pending,document.documentElement.lang);
