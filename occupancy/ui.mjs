import {locations,normalizeOccupancy} from './data.mjs';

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
.ss-occupancy .ss-occ-external{border:1px solid #a38b58;border-radius:8px;padding:8px;margin:10px 0 4px}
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

async function mount(root, language) {
  if (!root) return;
  const lang=Object.hasOwn(labels,language)?language:'en';
  const [back,subtitle,range,uncertainty,source,updated,quality,unapproved,missing,official,count,forecast,people,verified,limited]=labels[lang];
  const copy=displayCopy[lang];
  const style=add(root,'style',trackerCSS);
  const number=new Intl.NumberFormat(lang);
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'});
  const button=add(root,'button',back);
  button.type='button';
  button.className='back';
  button.dataset.go='more';
  add(root,'h1','LIVE TRACKER – GLOBAL OCCUPANCY');
  add(root,'p',subtitle);
  const summary=add(root,'section','');
  summary.className='ss-occupancy-summary';
  const enabled=locations.filter(location=>location.source).length;
  add(summary,'strong',enabled?copy.active:copy.inactive);
  add(summary,'p',copy.explain);
  const cameraButton=add(summary,'button',copy.liveview);
  cameraButton.type='button';
  cameraButton.className='btn soft';
  cameraButton.dataset.go='liveview';

  const sections=locations.map(location=>{
    const card=add(root,'article','');
    card.className='panel ss-occupancy-card';
    add(card,'h2',location.name);
    add(card,'p',new Intl.DisplayNames([lang],{type:'region'}).of(location.country));
    const reading=add(card,'p','—');
    reading.className='ss-occ-reading';
    const status=add(card,'p',location.source?copy.pending:copy.notConnected);
    status.className='ss-occ-status';
    reading.setAttribute('aria-label',range+': '+missing);
    const details=add(card,'dl','');
    const fields=[range,uncertainty,source,updated,quality].map(label=>{
      add(details,'dt',label);
      return add(details,'dd',missing);
    });
    if (location.source) fields[2].textContent=location.source.name;
    fields[4].textContent=location.source ? missing : unapproved;
    if (location.official) {
      linkTo(card,location.official,copy.external+' ↗','ss-occ-external');
      add(card,'p',copy.externalHint);
    }
    if (location.info) linkTo(card,location.info,copy.info+' · '+location.infoName+' ↗');
    return {fields,reading,status};
  });

  if (!locations.some(location=>location.source)) return;

  async function refresh() {
    if (!root.isConnected) return;
    let values;
    try {
      const response=await fetch('/api/occupancy',{signal:AbortSignal.timeout(7000)});
      if (response.ok) values=await response.json();
    } catch { /* A failed refresh clears old values. */ }
    if (!root.isConnected) return;
    let nextRefresh=60000;
    locations.forEach((location,index)=>{
      if (!location.source) return;
      const {fields,reading:headline,status}=sections[index];
      const reading=normalizeOccupancy(location,values?.[location.id]);
      if (!reading) {
        for (const field of [0,1,3,4]) fields[field].textContent=missing;
        headline.textContent='—';
        headline.setAttribute('aria-label',range+': '+missing);
        status.textContent=copy.pending;
        return;
      }
      fields[0].textContent=number.format(reading.min)+'–'+number.format(reading.max)+' '+people;
      headline.textContent=fields[0].textContent;
      headline.setAttribute('aria-label',range+': '+fields[0].textContent);
      status.textContent=reading.method==='aggregated_count'?count:forecast;
      fields[1].textContent='±'+number.format(reading.uncertainty)+' '+people;
      fields[3].textContent=date.format(new Date(reading.updatedAt));
      fields[4].textContent=(location.source.quality==='verified'?verified:limited)+' · '+
        (reading.method==='aggregated_count'?count:forecast);
      const remaining=Date.parse(reading.updatedAt)+location.source.maxAgeMs-Date.now();
      nextRefresh=Math.min(nextRefresh,Math.max(1,remaining));
    });
    setTimeout(()=>{
      if (!root.isConnected) return;
      sections.forEach(({fields,reading:headline,status},index)=>{
        const location=locations[index];
        if (location.source && !normalizeOccupancy(location,values?.[location.id])) {
          for (const field of [0,1,3,4]) fields[field].textContent=missing;
          headline.textContent='—';
          headline.setAttribute('aria-label',range+': '+missing);
          status.textContent=copy.pending;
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
