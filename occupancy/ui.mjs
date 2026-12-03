import {locations,normalizeOccupancy} from './data.mjs';

const labels={
  de:['Mehr','Besucherauslastung','Besucherbereich','Unsicherheit','Datenquelle','Stand','Datenqualität','Keine freigegebenen Daten','Keine Angabe','Offizielle Auslastungsanzeige öffnen','Aggregierte Zählung','Empirisch validierte Prognose','Personen','Geprüft','Eingeschränkt'],
  en:['More','Visitor occupancy','Visitor range','Uncertainty','Data source','Updated','Data quality','No authorised data','Unavailable','Open official occupancy display','Aggregated count','Empirically validated forecast','people','Verified','Limited'],
  fr:['Plus','Fréquentation','Fourchette de visiteurs','Incertitude','Source','Mise à jour','Qualité des données','Aucune donnée autorisée','Indisponible','Ouvrir l’indicateur officiel','Comptage agrégé','Prévision validée empiriquement','personnes','Vérifiée','Limitée'],
  it:['Altro','Affluenza','Intervallo di visitatori','Incertezza','Fonte','Aggiornamento','Qualità dei dati','Nessun dato autorizzato','Non disponibile','Apri l’indicatore ufficiale','Conteggio aggregato','Previsione validata empiricamente','persone','Verificata','Limitata']
};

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
  const number=new Intl.NumberFormat(lang);
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'});
  const button=add(root,'button',back);
  button.type='button';
  button.className='back';
  button.dataset.go='more';
  add(root,'h1','LIVE TRACKER – GLOBAL OCCUPANCY');
  add(root,'p',subtitle);

  const sections=locations.map(location=>{
    const card=add(root,'article','');
    card.className='panel ss-occupancy-card';
    add(card,'h2',location.name);
    add(card,'p',new Intl.DisplayNames([lang],{type:'region'}).of(location.country));
    const details=add(card,'dl','');
    const fields=[range,uncertainty,source,updated,quality].map(label=>{
      add(details,'dt',label);
      return add(details,'dd',missing);
    });
    if (location.source) fields[2].textContent=location.source.name;
    fields[4].textContent=location.source ? missing : unapproved;
    if (location.official) {
      const link=add(card,'a',official);
      link.href=location.official;
      link.target='_blank';
      link.rel='noopener noreferrer';
    }
    return fields;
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
      const fields=sections[index];
      const reading=normalizeOccupancy(location,values?.[location.id]);
      if (!reading) {
        for (const field of [0,1,3,4]) fields[field].textContent=missing;
        return;
      }
      fields[0].textContent=number.format(reading.min)+'–'+number.format(reading.max)+' '+people;
      fields[1].textContent='±'+number.format(reading.uncertainty)+' '+people;
      fields[3].textContent=date.format(new Date(reading.updatedAt));
      fields[4].textContent=(location.source.quality==='verified'?verified:limited)+' · '+
        (reading.method==='aggregated_count'?count:forecast);
      const remaining=Date.parse(reading.updatedAt)+location.source.maxAgeMs-Date.now();
      nextRefresh=Math.min(nextRefresh,Math.max(1,remaining));
    });
    setTimeout(()=>{
      if (!root.isConnected) return;
      sections.forEach((fields,index)=>{
        const location=locations[index];
        if (location.source && !normalizeOccupancy(location,values?.[location.id])) {
          for (const field of [0,1,3,4]) fields[field].textContent=missing;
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
