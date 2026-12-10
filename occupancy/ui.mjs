import {locations, normalizeOccupancy, occupancyStatus, occupancyLevel, occupancyPresentation, withTimeout, maxHistoryMs, refreshMs} from './data.mjs?v=139';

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
.ss-occupancy .ss-occ-trend{margin:8px 0;font-size:.8rem}
.ss-occupancy .ss-occ-trend svg{display:block;width:100%;max-width:320px;height:auto;background:#f5f6f7}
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
const words={
  de:['Mehr','Zu LIVE VIEW · Webcams','Besucherauslastung','Standort, Stadt, Region, Land oder Kategorie','Alle Standorte','Aktuelle Messwerte','Standortinformationen','Aktualisieren','Standorte','Keine passenden Standorte','Externe Betreiberanzeige','Keine Live-Daten verfügbar','Daten werden geladen','Datenquelle vorübergehend nicht erreichbar','Letzter bestätigter Messwert','Geschlossen','Keine aktuellen Messwerte','Besucherzahl (Sensorzählung)','Bestätigte Kapazität','Messstand / Quellenzeit','Quelle','Offizielle Anzeige öffnen','Thermalbad','Schwimmbad','Gering','Mittel','Hoch','Sehr hoch','Auslastung','Besucherbereich','Unsicherheit','Die Zürcher Sensorzählung kann höher ausfallen als die Eintritte.'],
  en:['More','Open LIVE VIEW · webcams','Visitor occupancy','Search place, city, region, country or category','All locations','Current measurements','Location information','Refresh','locations','No matching locations','External operator display','No live data available','Loading data','Source temporarily unavailable','Last confirmed measurement','Closed','No current measurements','Visitors (sensor count)','Confirmed capacity','Measurement / source time','Source','Open official display','Thermal bath','Swimming pool','Low','Moderate','High','Very high','Occupancy','Visitor range','Uncertainty','Zürich sensor counts can exceed admissions.'],
  fr:['Plus','Ouvrir LIVE VIEW · webcams','Fréquentation','Rechercher un lieu, une ville, une région, un pays ou une catégorie','Tous les sites','Mesures actuelles','Informations sur le site','Actualiser','sites','Aucun site correspondant','Indicateur externe de l’exploitant','Aucune donnée en direct','Chargement des données','Source temporairement indisponible','Dernière mesure confirmée','Fermé','Aucune mesure actuelle','Visiteurs (comptage par capteurs)','Capacité confirmée','Heure de mesure / de la source','Source','Ouvrir l’indicateur officiel','Thermes','Piscine','Faible','Moyenne','Élevée','Très élevée','Taux d’occupation','Fourchette de visiteurs','Incertitude','Les comptages par capteurs à Zurich peuvent dépasser les entrées.'],
  it:['Altro','Apri LIVE VIEW · webcam','Affluenza','Cerca luogo, città, regione, paese o categoria','Tutti i luoghi','Misurazioni attuali','Informazioni sul luogo','Aggiorna','luoghi','Nessun luogo corrispondente','Indicatore esterno del gestore','Nessun dato in diretta','Caricamento dei dati','Fonte temporaneamente non disponibile','Ultima misurazione confermata','Chiuso','Nessuna misurazione attuale','Visitatori (conteggio tramite sensori)','Capacità confermata','Ora della misura / fonte','Fonte','Apri l’indicatore ufficiale','Terme','Piscina','Bassa','Media','Alta','Molto alta','Affluenza','Intervallo di visitatori','Incertezza','I conteggi dei sensori di Zurigo possono superare gli ingressi.']
};
const additions=`
.ss-occupancy .ss-occ-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.ss-occupancy .ss-occ-controls input{grid-column:1/-1}
.ss-occupancy :is(.ss-occ-controls,.ss-occ-place-controls) select{min-width:0;min-height:44px;border:1px solid #a38b58;border-radius:10px;padding:4px;background:#0a1324;color:#ebd7a4}
.ss-occupancy .ss-occ-place-controls{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:6px;margin-top:6px}
.ss-occupancy .ss-occ-place-controls button{min-height:44px;padding:0;font-size:1.25rem}
.ss-occupancy .ss-occ-controls button{grid-column:1/-1;min-height:44px;margin:0}
.ss-occupancy .ss-occ-band span{inset-inline-start:0;background:var(--occ-color,#6c7480)}
.ss-occupancy [data-level=low]{--occ-color:#227942}
.ss-occupancy [data-level=medium]{--occ-color:#a47a00}
.ss-occupancy [data-level=high]{--occ-color:#ba5110}
.ss-occupancy [data-level=veryHigh]{--occ-color:#a6202f}
.ss-occupancy .ss-occ-external{color:#0a1324}
.ss-occupancy .ss-occ-directory .ss-occupancy-card{background:#fff;color:#0a1324;border:1px solid #e5e7eb;border-radius:12px}
.ss-occupancy .ss-occ-directory .ss-occ-reading{font-size:1.45rem;font-weight:700!important;line-height:1.2;font-variant-numeric:tabular-nums}
.ss-occupancy .ss-occ-extra{font-size:.76rem;margin:3px 0 2px 14px;color:#45546a}
.ss-occupancy [data-state=fresh][data-reading-kind=sensor_count] .ss-occ-reading,
.ss-occupancy [data-state=fresh][data-reading-kind=aggregated_count] .ss-occ-reading{color:#166534}
.ss-occupancy [data-reading-kind=estimate] .ss-occ-reading{color:#745922}
.ss-occupancy [data-state=stale] .ss-occ-reading{color:#9a3412}
.ss-occupancy .ss-occ-directory .ss-occ-body a{min-height:44px}
`;
const dashboardCSS=`
#screen .ss-occupancy > .ss-gold-heading{width:auto;margin-inline:0}
.ss-occupancy .ss-occ-directory .ss-occupancy-card{border-radius:16px;margin:8px 0;border:1px solid #dfe3e8;box-shadow:0 2px 8px #0a132409}
.ss-occupancy .ss-occ-directory .ss-occupancy-card>summary{padding:14px;list-style:none}
.ss-occupancy .ss-occ-directory summary::-webkit-details-marker{display:none}
.ss-occupancy .ss-occ-directory summary h2{display:block;font-size:1.1rem;line-height:1.3}
.ss-occupancy .ss-occ-directory .ss-occ-tag{margin:4px 0 8px}
.ss-occupancy .ss-occ-status{display:inline-block;border-radius:20px;padding:4px 8px;background:#edf0f4;color:#45546a}
.ss-occupancy [data-state=fresh] .ss-occ-status{background:#e0f3e7;color:#166534}
.ss-occupancy [data-state=stale] .ss-occ-status,.ss-occupancy [data-state=error] .ss-occ-status{background:#fff1e5;color:#9a3412}
.ss-occupancy .ss-occ-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.ss-occupancy .ss-occ-metric-label{display:block;font-size:.78rem;color:#45546a;margin:0 0 4px}
.ss-occupancy .ss-occ-directory .ss-occ-reading,.ss-occupancy .ss-occ-percent{margin:0;font-size:1.55rem;font-weight:750;line-height:1.25;font-variant-numeric:tabular-nums}
.ss-occupancy .ss-occ-directory .ss-occ-extra,.ss-occupancy .ss-occ-directory .ss-occ-band{margin:8px 0}
.ss-occupancy .ss-occ-directory .ss-occ-status{margin:0}
.ss-occupancy .ss-occ-source{font-size:.75rem;color:#45546a;border-top:1px solid #e2e5e9;padding-top:8px;margin-top:9px;line-height:1.5}
.ss-occupancy .ss-occ-trend{margin:10px 0;color:#45546a}
.ss-occupancy .ss-occ-trend svg{max-width:none;background:transparent}
.ss-occupancy .ss-occ-chart-times{display:flex;justify-content:space-between;gap:8px;font-size:.7rem}
.ss-occupancy .ss-occ-directory .ss-occ-body{padding:0 14px 12px}
.ss-occupancy .ss-occ-detail-hint{display:block;font-size:.75rem;margin-top:8px;color:#6a542b;text-decoration:underline}
.ss-occupancy .ss-occ-metrics[hidden],.ss-occupancy .ss-occ-source[hidden]{display:none!important}
`;
const dashboardCopy={
 de:{persons:'Personen vor Ort',detail:'Quellen und Details anzeigen',noChart:'Verlauf erst ab zwei bestätigten Messwerten',checked:'Abruf geprüft',noData:'Keine aktuellen Messwerte bestätigt',partial:'Einzelne Quellen nicht erreichbar',disabled:'Live-Abruf noch nicht freigegeben.',subtitle:'Intelligente Besucherfrequenz'},
 en:{persons:'People on site',detail:'Show sources and details',noChart:'Trend requires two confirmed readings',checked:'Feed checked',noData:'No current readings confirmed',partial:'Some sources unavailable',disabled:'Live data access has not been enabled.',subtitle:'Visitor occupancy intelligence'},
 fr:{persons:'Personnes sur place',detail:'Afficher les sources et détails',noChart:'Courbe à partir de deux mesures confirmées',checked:'Flux vérifié',noData:'Aucune mesure actuelle confirmée',partial:'Certaines sources indisponibles',disabled:'L’accès aux données en direct n’est pas activé.',subtitle:'Fréquentation intelligente'},
 it:{persons:'Persone sul posto',detail:'Mostra fonti e dettagli',noChart:'Andamento da due misure confermate',checked:'Dati verificati',noData:'Nessuna misura attuale confermata',partial:'Alcune fonti non disponibili',disabled:'L’accesso ai dati in diretta non è attivo.',subtitle:'Affluenza intelligente'}
};
const peopleCopy={
 de:{people:'Personen',sensor:'Sensorzählung',aggregate:'Aggregierte Zählung',estimate:'Berechnete Schätzung · keine Live-Messung',unknown:'Personenzahl nicht verfügbar'},
 en:{people:'people',sensor:'Sensor count',aggregate:'Aggregated count',estimate:'Calculated estimate · not a live measurement',unknown:'Person count unavailable'},
 fr:{people:'personnes',sensor:'Comptage par capteurs',aggregate:'Comptage agrégé',estimate:'Estimation calculée · pas de mesure en direct',unknown:'Nombre de personnes indisponible'},
 it:{people:'persone',sensor:'Conteggio tramite sensori',aggregate:'Conteggio aggregato',estimate:'Stima calcolata · nessuna misura in diretta',unknown:'Numero di persone non disponibile'}
};
const observedCounts=new Map();
const chartLabel={
 de:'Beobachteter Verlauf dieser Sitzung',en:'Observed counts this session',
 fr:'Mesures observées pendant cette session',it:'Misurazioni osservate in questa sessione'
};
function appendObservedTrend(body,samples,lang,date,number,maxGap,now){
 if(samples.length<2||Date.parse(samples.at(-1).updatedAt)<=Date.parse(samples[0].updatedAt))return;
 const caption=chartLabel[lang];
 const figure=add(body,'figure','','ss-occ-trend');
 add(figure,'figcaption',caption);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 240 64');
 svg.setAttribute('role','img');
 svg.setAttribute('aria-label',samples.map(({updatedAt,visitors})=>date.format(new Date(updatedAt))+' · '+number.format(visitors)).join('; '));
 const start=Date.parse(samples[0].updatedAt),end=now;
 const highest=Math.max(1,...samples.map(sample=>sample.visitors));
 for(const y of [4,23,42,60]){
  const grid=document.createElementNS(svg.namespaceURI,'line');
  for(const [key,value] of Object.entries({x1:4,x2:236,y1:y,y2:y,stroke:'#dfe3e8','stroke-width':1}))grid.setAttribute(key,value);
  svg.append(grid);
 }
 const x=time=>4+232*(time-start)/(end-start);
 const y=value=>60-56*value/highest;
 const series=document.createElementNS(svg.namespaceURI,'path');
 let previous=-Infinity;
 const path=samples.map(({updatedAt,visitors})=>{
  const time=Date.parse(updatedAt);
  const command=time-previous<=maxGap?'L':'M';
  previous=time;
  const point=document.createElementNS(svg.namespaceURI,'circle');
  point.setAttribute('cx',x(time));point.setAttribute('cy',y(visitors));
  point.setAttribute('r','2');point.setAttribute('fill','#227942');
  svg.append(point);
  return command+x(time)+','+y(visitors);
 }).join(' ');
 series.setAttribute('d',path);series.setAttribute('fill','none');
 series.setAttribute('stroke','#227942');series.setAttribute('stroke-width','2');
 svg.prepend(series);
 const current=document.createElementNS(svg.namespaceURI,'line');
 for(const [key,value] of Object.entries({x1:236,x2:236,y1:4,y2:60,stroke:'#45546a'})) current.setAttribute(key,value);
 svg.append(current);figure.append(svg);
 const times=add(figure,'div','','ss-occ-chart-times');
 const time=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'});
 add(times,'span',time.format(new Date(start)));add(times,'span',time.format(new Date(end)));
}
const lastKnown=new Map();
let dispose;

function add(parent,tag,text='',className='') {
  const child=document.createElement(tag);
  if (text) child.textContent=text;
  if (className) child.className=className;
  parent.append(child);
  return child;
}

function linkTo(parent,url,text,cls) {
  const link=add(parent,'a',text,cls);
  link.href=url;
  link.target='_blank';
  link.rel='noopener noreferrer';
}

function mount(root, language) {
  if (!root || root.dataset.ready) return;
  dispose?.();
  root.dataset.ready='true';
  const lang=Object.hasOwn(words,language)?language:'en';
  const [back,camera,subtitle,searchLabel,all,current,information,refreshLabel,results,none,external,info,loading,failed,stale,closed,missing,visitors,capacity,updated,sourceLabel,official,thermal,pool,low,medium,high,veryHigh,percentLabel,range,uncertainty,sensorNote]=words[lang];
  const statusText={external,info,loading,error:failed,stale,closed,missing,fresh:current};
  const levelText={low,medium,high,veryHigh};
  const dc=dashboardCopy[lang];
  add(root,'style',trackerCSS+additions+dashboardCSS);
  const number=new Intl.NumberFormat(lang==='de'?'de-CH':lang);
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Zurich'});
  const nav=add(root,'nav','','ss-occ-nav');
  const backButton=add(nav,'button',back,'back');
  backButton.type='button';
  backButton.dataset.go='more';
  const cameraButton=add(nav,'button',camera,'btn soft');
  cameraButton.type='button';
  cameraButton.dataset.go='liveview';
  const hero=add(root,'header','','ss-gold-heading');
  add(hero,'h1','✦ LIVE TRACKER','top-title');
  add(hero,'p',subtitle,'subtitle');

  const directory=add(root,'section','','ss-occ-directory');
  const controls=add(directory,'div','','ss-occ-controls');
  const search=add(controls,'input');
  search.type='search';
  search.id='ss-occ-search';
  search.placeholder=searchLabel;
  search.setAttribute('aria-label',searchLabel);
  const select=add(controls,'select');
  // The options also name the three directory views.
  select.setAttribute('aria-label',({de:'Standortfilter',en:'Location filter',fr:'Filtre des sites',it:'Filtro dei luoghi'})[lang]);
  for (const [value,text] of Object.entries({all,current,information})) add(select,'option',text).value=value;
  const chartWindow=add(controls,'select');
  const chartLabels={
    de:['Messzeitraum','Letzte Stunde','Letzte 24 Stunden'],
    en:['Measurement period','Last hour','Last 24 hours'],
    fr:['Période de mesure','Dernière heure','Dernières 24 heures'],
    it:['Periodo di misurazione','Ultima ora','Ultime 24 ore']
  }[lang];
  chartWindow.setAttribute('aria-label',chartLabels[0]);
  add(chartWindow,'option',chartLabels[1]).value='3600000';
  add(chartWindow,'option',chartLabels[2]).value=String(maxHistoryMs);
  chartWindow.value=String(maxHistoryMs);
  const refreshButton=add(controls,'button',refreshLabel,'btn soft');
  refreshButton.type='button';
  const cityLabels={
    de:['Alle Orte','Ort in meiner Nähe wählen','Kein erfasster Ort in der Nähe.','Standort nicht verfügbar. Bitte Ort manuell wählen.'],
    en:['All cities','Select a nearby city','No listed city nearby.','Location unavailable. Select a city manually.'],
    fr:['Toutes les villes','Choisir une ville proche','Aucune ville recensée à proximité.','Localisation indisponible. Choisissez une ville manuellement.'],
    it:['Tutte le città','Scegli una città vicina','Nessuna città in elenco nelle vicinanze.','Posizione non disponibile. Scegli una città manualmente.']
  }[lang];
  const placeControls=add(directory,'div','','ss-occ-place-controls');
  const cityFilter=add(placeControls,'select');
  cityFilter.setAttribute('aria-label',cityLabels[0]);
  add(cityFilter,'option',cityLabels[0]).value='';
  const locate=add(placeControls,'button','⌖','btn soft');
  locate.type='button';
  locate.setAttribute('aria-label',cityLabels[1]);
  locate.title=cityLabels[1];
  const locationStatus=add(directory,'p','','ss-occ-summary-note');
  locationStatus.setAttribute('role','status');
  const notice=add(directory,'p','','ss-occ-summary-note');
  notice.setAttribute('role','status');
  const resultCount=add(directory,'p');
  resultCount.setAttribute('role','status');
  const empty=add(directory,'p',none);
  const countries=new Map();
  const regions=typeof Intl.DisplayNames==='function' ? new Intl.DisplayNames([lang],{type:'region'}) : null;
  const collator=new Intl.Collator(lang);
  const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(lang);
  const countryName=location=>regions?.of(location.country)||location.country;
  const types={
    de:['Innenstadt','Einkaufszentrum','Bahnhof'],
    en:['City centre','Shopping centre','Railway station'],
    fr:['Centre-ville','Centre commercial','Gare'],
    it:['Centro città','Centro commerciale','Stazione']
  }[lang];
  const categories={thermal,pool,'city-centre':types[0],mall:types[1],station:types[2]};
  const categoryName=location=>categories[location.category];
  const ordered=[...locations].sort((a,b)=>collator.compare(countryName(a),countryName(b))||
    collator.compare(a.city,b.city)||collator.compare(a.name,b.name));
  for (const city of [...new Set(ordered.map(location=>location.city))]) add(cityFilter,'option',city).value=city;
  const cards=ordered.map(location=>{
    if (!countries.has(location.country)) {
      const group=add(directory,'section');
      add(group,'h2',countryName(location),'ss-occ-country-title');
      countries.set(location.country,{group,cities:new Map()});
    }
    const country=countries.get(location.country);
    if (!country.cities.has(location.city)) {
      const group=add(country.group,'section');
      add(group,'h3',location.city,'ss-occ-city-title');
      country.cities.set(location.city,{group,cards:[]});
    }
    const city=country.cities.get(location.city);
    const card=add(city.group,'details','','panel ss-occupancy-card');
    card.dataset.location=location.id;
    city.cards.push(card);
    const title=add(card,'summary');
    add(title,'h2',location.name);
    add(title,'span',categoryName(location)+' · '+location.region,'ss-occ-tag');
    const status=add(title,'p','','ss-occ-status');
    const metrics=add(title,'div','','ss-occ-metrics');
    const people=add(metrics,'div');
    const personLabel=add(people,'span',dc.persons,'ss-occ-metric-label');
    const headline=add(people,'p','','ss-occ-reading');
    const occupancy=add(metrics,'div');
    add(occupancy,'span',percentLabel,'ss-occ-metric-label');
    const percent=add(occupancy,'p','','ss-occ-percent');
    const extra=add(title,'p','','ss-occ-extra');
    const band=add(title,'div','','ss-occ-band');
    band.setAttribute('aria-hidden','true');
    const fill=add(band,'span');
    const trend=add(title,'div');
    const source=add(title,'p','','ss-occ-source');
    add(title,'span',dc.detail,'ss-occ-detail-hint');
    const body=add(card,'div','','ss-occ-body');
    const details=add(body,'dl');
    if (location.source?.method==='sensor_count') add(body,'p',sensorNote);
    if (location.source?.url) linkTo(body,location.source.url,location.source.name);
    if (location.official) linkTo(body,location.official,official,'ss-occ-external');
    if (location.info) linkTo(body,location.info,location.infoName);
    for (const entry of location.additionalInfo||[]) linkTo(body,entry.url,entry.name);
    return {location,card,headline,status,extra,details,band,fill,metrics,personLabel,percent,occupancy,trend,source};
  });

  let entries, lastFetchedAt, inFlight=false, timer, expiryTimer;
  const lifetime=new AbortController();
  function filter() {
    const query=fold(search.value).trim().split(/\s+/).filter(Boolean);
    let shown=0;
    for (const {location,card} of cards) {
      const text=fold([location.name,location.city,location.region,location.country,countryName(location),categoryName(location)].join(' '));
      const view=select.value;
      const member=view==='all' || view==='current' && card.dataset.state==='fresh' || view==='information' && !location.source;
      card.hidden=!member || !!cityFilter.value&&location.city!==cityFilter.value || !query.every(word=>text.includes(word));
      if (!card.hidden) shown++;
    }
    for (const country of countries.values()) {
      for (const city of country.cities.values()) city.group.hidden=city.cards.every(card=>card.hidden);
      country.group.hidden=[...country.cities.values()].every(city=>city.group.hidden);
    }
    resultCount.textContent=number.format(shown)+' / '+number.format(locations.length)+' '+results;
    empty.hidden=shown!==0;
  }

  function render() {
    if (!root.isConnected) return;
    clearTimeout(expiryTimer);
    const now=Date.now();
    let nextExpiry=Infinity;
    for (const {location,card,headline,status,extra,details,band,fill,metrics,personLabel,percent,occupancy,trend,source} of cards) {
      const entry=entries?.[location.id];
      const responseReading=entry?.state==='ok'?normalizeOccupancy(location,entry.reading,now):null;
      let last=lastKnown.get(location.id);
      if (responseReading && (!last || responseReading.updatedAt>=last.updatedAt)) {
        last={...responseReading,fetchedAt:lastFetchedAt};
        lastKnown.set(location.id,last);
        if (!responseReading.closed && ['sensor_count','aggregated_count'].includes(responseReading.method) && Number.isSafeInteger(responseReading.visitors)) {
          const samples=(observedCounts.get(location.id)??[]).filter(item=>now-Date.parse(item.updatedAt)<maxHistoryMs);
          if(samples.at(-1)?.updatedAt===responseReading.updatedAt) samples.pop();
          samples.push(responseReading);
          observedCounts.set(location.id,samples.slice(-96));
        }
      }
      if (last && now-Date.parse(last.updatedAt)>=maxHistoryMs) {lastKnown.delete(location.id);last=null;}
      const effectiveEntry=responseReading?.updatedAt===last?.updatedAt && responseReading ? entry
        : entry?.state==='ok' ? {state:'missing'} : entry;
      const state=occupancyStatus(location,effectiveEntry,last,now);
      if (last && location.source) {
        const ageLimit=state==='fresh'||state==='closed' ? location.source.maxAgeMs : maxHistoryMs;
        nextExpiry=Math.min(nextExpiry,Date.parse(last.updatedAt)+ageLimit-now);
      }
      card.dataset.state=state;
      const measured=last&&['sensor_count','aggregated_count'].includes(last.method);
      const labels={
        de:['Live-Messung','Historische Messung','Keine Daten','Abrufzeit','Messalter'],
        en:['Live measurement','Historical measurement','No data','Fetch time','Reading age'],
        fr:['Mesure en direct','Mesure historique','Aucune donnée','Heure de collecte','Âge de la mesure'],
        it:['Misurazione in diretta','Misurazione storica','Nessun dato','Ora di acquisizione','Età della misura']
      }[lang];
      status.textContent=measured&&state==='fresh'?labels[0]:measured&&state==='stale'?labels[1]:
        ['info','missing'].includes(state)?labels[2]:statusText[state];
      if (state==='stale' && entry?.state==='error') status.textContent+=' · '+failed;
      if (state==='stale' && last.closed) status.textContent+=' · '+closed;
      const display=state==='fresh'||state==='stale'||state==='closed'?last:null;
      const presentation=occupancyPresentation(location,display);
      const copy=peopleCopy[lang];
      const percentage=presentation.percent;
      const level=state==='fresh'&&presentation.kind!=='estimate'?occupancyLevel(location.source,percentage):'unknown';
      card.dataset.level=level;
      card.dataset.readingKind=presentation.kind;
      headline.textContent=presentation.kind==='estimate'
        ? number.format(presentation.min)+'–'+number.format(presentation.max)+' '+copy.people
        : presentation.visitors!==undefined?number.format(presentation.visitors)+' '+copy.people:'';
      personLabel.textContent=presentation.kind==='estimate'?copy.estimate:dc.persons;
      metrics.hidden=!headline.textContent&&percentage===undefined;
      headline.textContent=headline.textContent||'—';
      occupancy.hidden=percentage===undefined;
      percent.textContent=percentage===undefined?'—':number.format(percentage)+' %';
      const kindLabel=presentation.kind==='estimate'?copy.estimate
        :presentation.kind==='sensor_count'?copy.sensor
        :presentation.kind==='aggregated_count'?copy.aggregate
        :state==='closed'?'':copy.unknown;
      extra.textContent=[kindLabel,display?.capacity!==undefined?capacity+': '+number.format(display.capacity):'',levelText[level]||''].filter(Boolean).join(' · ');
      extra.hidden=!extra.textContent;
      band.hidden=state!=='fresh'||percentage===undefined;
      fill.style.width=state==='fresh' && percentage!==undefined?percentage+'%':'0%';
      details.replaceChildren();
      const fields=[
        [percentLabel,percentage===undefined?null:number.format(percentage)+' %'+(levelText[level]?' · '+levelText[level]:'')],
        [copy.people,presentation.visitors===undefined?null:number.format(presentation.visitors)],
        [capacity,display?.capacity===undefined?null:number.format(display.capacity)],
        [range,presentation.kind==='estimate'?number.format(presentation.min)+'–'+number.format(presentation.max)+' '+copy.people:null],
        [uncertainty,display?.uncertainty===undefined?null:'±'+number.format(display.uncertainty)],
        [sourceLabel,location.source?.name],
        [updated,display?.updatedAt?date.format(new Date(display.updatedAt))+' · Europe/Zurich':null],
        [labels[3],display?.fetchedAt?date.format(new Date(display.fetchedAt))+' · Europe/Zurich':null],
        [labels[4],display?.updatedAt?number.format(Math.floor((now-Date.parse(display.updatedAt))/60000))+' min':null]
      ];
      for (const [label,text] of fields) if (text) {add(details,'dt',label);add(details,'dd',text);}
      if(display?.method==='sensor_count'){
        add(details,'dt',{de:'Datenqualität',en:'Data quality',fr:'Qualité des données',it:'Qualità dei dati'}[lang]);
        add(details,'dd',sensorNote);
      }
      trend.replaceChildren();
      if(display && !display.closed && ['sensor_count','aggregated_count'].includes(display.method)){
        const samples=(observedCounts.get(location.id)??[]).filter(sample=>now-Date.parse(sample.updatedAt)<=Number(chartWindow.value));
        appendObservedTrend(trend,samples,lang,date,number,location.source.maxAgeMs,now);
        if(!trend.childElementCount)add(trend,'p',dc.noChart,'ss-occ-summary-note');
      }
      source.textContent=[display?.updatedAt?updated+': '+date.format(new Date(display.updatedAt))+' · Europe/Zurich':'',location.source?.name?sourceLabel+': '+location.source.name:''].filter(Boolean).join(' · ');
      source.hidden=!source.textContent;
      details.hidden=!details.childElementCount;
    }
    filter();
    if (Number.isFinite(nextExpiry)) expiryTimer=setTimeout(render,Math.max(1,nextExpiry));
  }

  let feedPaused=false;
  async function refresh() {
    if (feedPaused || inFlight || !root.isConnected) return;
    clearTimeout(timer);
    inFlight=true;
    refreshButton.disabled=true;
    notice.textContent=loading;
    let requestFailed=false;
    try {
      entries=await withTimeout(8500,async signal=>{
        const response=await fetch('/api/occupancy',{signal,cache:'no-store'});
        if (!response.ok || response.redirected) throw Error('unavailable');
        const payload=await response.json();
        if (payload?.version!==2 || !payload.entries || typeof payload.entries!=='object' || Array.isArray(payload.entries)) throw Error('invalid feed');
        feedPaused=payload.enabled===false;
        return Object.fromEntries(locations.filter(({source})=>source).map(({id})=>{
          const entry=payload.entries[id];
          return [id,entry && ['ok','missing','error'].includes(entry.state) ? entry : {state:'missing'}];
        }));
      });
      lastFetchedAt=Date.now();
    } catch {
      requestFailed=true;
      entries=Object.fromEntries(locations.filter(({source})=>source).map(({id})=>[id,{state:'error'}]));
    } finally {
      inFlight=false;
    }
    if (!root.isConnected) return;
    refreshButton.disabled=feedPaused;
    render();
    const confirmed=cards.filter(({card})=>card.dataset.state==='fresh'||card.dataset.state==='closed').length;
    const failedSources=Object.values(entries||{}).some(entry=>entry.state==='error');
    notice.textContent=feedPaused?dc.disabled:requestFailed?failed:
      confirmed?dc.checked+': '+date.format(new Date())+' · '+number.format(confirmed)+' '+current+(failedSources?' · '+dc.partial:''):
      dc.noData+(failedSources?' · '+dc.partial:'');
    if (!feedPaused) timer=setTimeout(refresh,refreshMs);
  }

  cityFilter.addEventListener('change',()=>{
    locationStatus.textContent='';
    filter();
  });
  locate.addEventListener('click',()=>{
    const unavailable=()=>{
      if (!root.isConnected) return;
      locate.disabled=false;
      locationStatus.textContent=cityLabels[3];
    };
    if (!navigator.geolocation) {unavailable();return;}
    locate.disabled=true;
    locationStatus.textContent='';
    // Approximate city centres for choosing an existing catalogue filter.
    const centres=[['Baden',47.473,8.306],['Ennetbaden',47.480,8.315],
      ['Winterthur',47.499,8.729],['Zürich',47.377,8.541]];
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if (!root.isConnected) return;
      locate.disabled=false;
      const {latitude,longitude,accuracy}=coords;
      const longitudeScale=Math.cos(latitude*Math.PI/180);
      const nearest=centres.map(([city,lat,lon])=>({
        city,distance:111.2*Math.hypot(lat-latitude,(lon-longitude)*longitudeScale)
      })).sort((a,b)=>a.distance-b.distance)[0];
      // Coordinates stay in the browser and are discarded after this lookup.
      if (!Number.isFinite(accuracy)||accuracy>2000||!(nearest.distance+accuracy/1000<=6)) {
        locationStatus.textContent=cityLabels[2];
        return;
      }
      cityFilter.value=nearest.city;
      locationStatus.textContent=nearest.city;
      filter();
    },unavailable,{timeout:10000,maximumAge:60000});
  });
  search.addEventListener('input',filter);
  select.addEventListener('change',filter);
  chartWindow.addEventListener('change',render);
  refreshButton.addEventListener('click',refresh);
  // Re-evaluate age between network refreshes and after resuming a background tab.
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden || !root.isConnected) return;
    render();
    refresh();
  },{signal:lifetime.signal});
  const observer=new MutationObserver(()=>{if (!root.isConnected) cleanup();});
  observer.observe(root.parentNode,{childList:true});
  function cleanup() {
    clearTimeout(expiryTimer);
    lifetime.abort();
    observer.disconnect();
    clearTimeout(timer);
  }
  dispose=cleanup;
  render();
  refresh();
}

window.ssOccupancy={mount};
mount(document.querySelector('[data-occupancy]'),document.documentElement.lang);
