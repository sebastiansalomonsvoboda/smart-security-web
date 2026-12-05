'use strict';
(() => {
  const I = {
    "de": {
      "report": "TRAVEL REPORT",
      "alert": "SMART ALERT",
      "planned": "Geplantes Angebot · kein Kauf möglich",
      "destination": "Reiseziel",
      "origin": "Abreiseort",
      "arrival": "Anreise",
      "departure": "Abreise",
      "accommodation": "Unterkunft (optional)",
      "preferences": "Präferenzen (optional)",
      "find": "Ort suchen",
      "create": "Bericht erstellen",
      "missing": "Keine bestätigten Daten",
      "save": "Auf diesem Gerät speichern",
      "share": "Teilen",
      "print": "PDF / Drucken",
      "delete": "Löschen",
      "saved": "Gespeicherte Berichte",
      "unknownDate": "Aktualität unbekannt",
      "official": "Offizielle Reisehinweise",
      "news": "Lokale Sicherheitsmeldungen",
      "weather": "Wetter und Unwetterwarnungen",
      "fares": "Taxi- und Uber-Kosten",
      "webcams": "Öffentliche Webcams",
      "hospitals": "Krankenhäuser und Versorgung",
      "emergency": "Lokale Notrufnummern",
      "culture": "Kulturelle Hinweise",
      "ai": "KI-Empfehlungen",
      "checklist": "Reisecheckliste",
      "startMonitoring": "Überwachung starten",
      "stopMonitoring": "Überwachung beenden",
      "notifications": "Benachrichtigungen",
      "alertNotice": "Kein garantierter Echtzeit-Notfallwarndienst.",
      "unavailable": "Dienst zurzeit nicht verfügbar.",
      "invalid": "Datum und Ort prüfen.",
      "source": "Quelle",
      "created": "Erstellt",
      "confirm": "Platzwahl bestätigen",
      "enablePush": "Benachrichtigungen aktivieren",
      "localPrivacy": "Optionale Angaben nur lokal verwenden.",
      "disablePush": "Diesem Gerät keine Benachrichtigungen mehr senden",
      "deleteAccount": "Serverdaten löschen",
      "serverPrivacy": "Überwachung und Verlauf werden auf dem Server gespeichert.",
      "plannedPrice": "Preis geplant",
      "reportNotice": "Vorbereitung ersetzt keine behördlichen Hinweise.",
      "noWeatherWarning": "Keine bestätigten Unwetterwarnungen verfügbar.",
      "aiConsent": "KI-Empfehlungen anfordern und Reiseziel, Daten und Reiseprofil senden",
      "enableEmail": "E-Mail aktivieren",
      "disableEmail": "E-Mail deaktivieren",
      "iosPush": "Web-Push auf dem iPhone und iPad: App zuerst zum Home-Bildschirm hinzufügen.",
      "safety": "Sicherheitslage",
      "nationalOnly": "Das ist eine nationale Behördeneinschätzung. Lokale Risiken können abweichen.",
      "preview": "Vorschau mit Quellen auf diesem Gerät. Die KI-Verbindung ist noch nicht eingerichtet.",
      "coverage": "Überwacht offizielle Reisehinweise und passende lokale Meldungen. Wetterwarnungen, Naturgefahren und Verkehrsstörungen sind noch nicht angebunden.",
      "profiles": ["Reiseprofil (optional)", "Allgemein", "Familie", "Geschäftsreise", "Outdoor", "Barrierearme Reise"],
      "testPush": "Test-Push senden",
      "testPushAccepted": "Der Push-Dienst hat den Test angenommen. Bitte die Benachrichtigung auf diesem Gerät prüfen."
    },
    "en": {
      "report": "TRAVEL REPORT",
      "alert": "SMART ALERT",
      "planned": "Planned offer · purchases unavailable",
      "destination": "Destination",
      "origin": "Departure city",
      "arrival": "Arrival",
      "departure": "Departure",
      "accommodation": "Accommodation (optional)",
      "preferences": "Preferences (optional)",
      "find": "Find place",
      "create": "Create report",
      "missing": "No verified data",
      "save": "Save on this device",
      "share": "Share",
      "print": "PDF / Print",
      "delete": "Delete",
      "saved": "Saved reports",
      "unknownDate": "Update time unknown",
      "official": "Official travel advice",
      "news": "Local safety news",
      "weather": "Weather and severe weather alerts",
      "fares": "Taxi and Uber costs",
      "webcams": "Public webcams",
      "hospitals": "Hospitals and medical care",
      "emergency": "Local emergency numbers",
      "culture": "Cultural information",
      "ai": "AI recommendations",
      "checklist": "Travel checklist",
      "startMonitoring": "Start monitoring",
      "stopMonitoring": "Stop monitoring",
      "notifications": "Notifications",
      "alertNotice": "No guaranteed real-time emergency warning service.",
      "unavailable": "Service currently unavailable.",
      "invalid": "Check the dates and place.",
      "source": "Source",
      "created": "Created",
      "confirm": "Confirm place",
      "enablePush": "Enable notifications",
      "localPrivacy": "Optional details stay on this device.",
      "disablePush": "Stop notifications on this device",
      "deleteAccount": "Delete server data",
      "serverPrivacy": "Monitoring and history are stored on the server.",
      "plannedPrice": "Planned price",
      "reportNotice": "Preparation does not replace official guidance.",
      "noWeatherWarning": "No verified severe weather warnings available.",
      "aiConsent": "Request AI advice and send the destination, travel dates and travel profile",
      "enableEmail": "Enable email",
      "disableEmail": "Disable email",
      "iosPush": "For Web Push on iPhone and iPad, add this app to the Home Screen first.",
      "safety": "Safety situation",
      "nationalOnly": "These are national official assessments. Local conditions may differ.",
      "preview": "On-device source preview. The AI connection is not configured yet.",
      "coverage": "Monitors official travel advice and matching local news. Weather alerts, natural hazards and traffic disruptions are not connected yet.",
      "profiles": ["Travel profile (optional)", "General", "Family", "Business", "Outdoor", "Accessible travel"],
      "testPush": "Send test push",
      "testPushAccepted": "The push service accepted the test. Check the notification on this device."
    },
    "fr": {
      "report": "TRAVEL REPORT",
      "alert": "SMART ALERT",
      "planned": "Offre prévue · achat indisponible",
      "destination": "Destination",
      "origin": "Ville de départ",
      "arrival": "Arrivée",
      "departure": "Départ",
      "accommodation": "Hébergement (facultatif)",
      "preferences": "Préférences (facultatif)",
      "find": "Rechercher un lieu",
      "create": "Créer le rapport",
      "missing": "Aucune donnée vérifiée",
      "save": "Enregistrer sur cet appareil",
      "share": "Partager",
      "print": "PDF / Imprimer",
      "delete": "Supprimer",
      "saved": "Rapports enregistrés",
      "unknownDate": "Date de mise à jour inconnue",
      "official": "Conseils officiels aux voyageurs",
      "news": "Actualités locales de sécurité",
      "weather": "Météo et alertes météo",
      "fares": "Coûts de taxi et Uber",
      "webcams": "Webcams publiques",
      "hospitals": "Hôpitaux et soins",
      "emergency": "Numéros d’urgence locaux",
      "culture": "Informations culturelles",
      "ai": "Recommandations de l’IA",
      "checklist": "Liste de voyage",
      "startMonitoring": "Démarrer la surveillance",
      "stopMonitoring": "Arrêter la surveillance",
      "notifications": "Notifications",
      "alertNotice": "Les alertes d’urgence en temps réel ne sont pas garanties.",
      "unavailable": "Service actuellement indisponible.",
      "invalid": "Vérifiez les dates et le lieu.",
      "source": "Source",
      "created": "Créé",
      "confirm": "Confirmer le lieu",
      "enablePush": "Activer les notifications",
      "localPrivacy": "Les informations facultatives restent sur cet appareil.",
      "disablePush": "Désactiver les notifications sur cet appareil",
      "deleteAccount": "Supprimer les données du serveur",
      "serverPrivacy": "La surveillance et l’historique sont stockés sur le serveur.",
      "plannedPrice": "Prix prévu",
      "reportNotice": "La préparation ne remplace pas les conseils officiels.",
      "noWeatherWarning": "Aucune alerte météo vérifiée disponible.",
      "aiConsent": "Demander des conseils IA et envoyer la destination, les dates et le profil de voyage",
      "enableEmail": "Activer les e-mails",
      "disableEmail": "Désactiver les e-mails",
      "iosPush": "Sur iPhone et iPad, ajoutez d’abord l’application à l’écran d’accueil.",
      "safety": "Situation de sécurité",
      "nationalOnly": "Ces évaluations officielles sont nationales. La situation locale peut varier.",
      "preview": "Aperçu des sources sur cet appareil. La connexion à l’IA n’est pas encore configurée.",
      "coverage": "Surveille les avis officiels et les actualités locales pertinentes. Les alertes météo, risques naturels et perturbations du trafic ne sont pas encore intégrés.",
      "profiles": ["Profil de voyage (facultatif)", "Général", "Famille", "Affaires", "Plein air", "Voyage accessible"],
      "testPush": "Envoyer un test push",
      "testPushAccepted": "Le service push a accepté le test. Vérifiez la notification sur cet appareil."
    },
    "it": {
      "report": "TRAVEL REPORT",
      "alert": "SMART ALERT",
      "planned": "Offerta prevista · acquisto non disponibile",
      "destination": "Destinazione",
      "origin": "Città di partenza",
      "arrival": "Arrivo",
      "departure": "Partenza",
      "accommodation": "Alloggio (facoltativo)",
      "preferences": "Preferenze (facoltative)",
      "find": "Cerca località",
      "create": "Crea rapporto",
      "missing": "Nessun dato verificato",
      "save": "Salva su questo dispositivo",
      "share": "Condividi",
      "print": "PDF / Stampa",
      "delete": "Elimina",
      "saved": "Rapporti salvati",
      "unknownDate": "Aggiornamento sconosciuto",
      "official": "Avvisi ufficiali di viaggio",
      "news": "Notizie locali sulla sicurezza",
      "weather": "Meteo e allerte meteo",
      "fares": "Costi di taxi e Uber",
      "webcams": "Webcam pubbliche",
      "hospitals": "Ospedali e cure",
      "emergency": "Numeri di emergenza locali",
      "culture": "Informazioni culturali",
      "ai": "Raccomandazioni IA",
      "checklist": "Lista di viaggio",
      "startMonitoring": "Avvia il monitoraggio",
      "stopMonitoring": "Interrompi il monitoraggio",
      "notifications": "Notifiche",
      "alertNotice": "Il servizio non garantisce allerte di emergenza in tempo reale.",
      "unavailable": "Servizio al momento non disponibile.",
      "invalid": "Controlla le date e la località.",
      "source": "Fonte",
      "created": "Creato",
      "confirm": "Conferma località",
      "enablePush": "Attiva notifiche",
      "localPrivacy": "Le informazioni facoltative restano su questo dispositivo.",
      "disablePush": "Interrompi le notifiche su questo dispositivo",
      "deleteAccount": "Elimina dati sul server",
      "serverPrivacy": "Monitoraggio e cronologia sono salvati sul server.",
      "plannedPrice": "Prezzo previsto",
      "reportNotice": "La preparazione non sostituisce le indicazioni ufficiali.",
      "noWeatherWarning": "Nessuna allerta meteo verificata disponibile.",
      "aiConsent": "Richiedi consigli IA e invia destinazione, date e profilo di viaggio",
      "enableEmail": "Attiva e-mail",
      "disableEmail": "Disattiva e-mail",
      "iosPush": "Su iPhone e iPad, aggiungi prima l’app alla schermata Home.",
      "safety": "Situazione della sicurezza",
      "nationalOnly": "Le valutazioni ufficiali sono nazionali. Le condizioni locali possono variare.",
      "preview": "Anteprima delle fonti sul dispositivo. Il collegamento all’IA non è ancora configurato.",
      "coverage": "Monitora gli avvisi ufficiali e le notizie locali pertinenti. Allerte meteo, rischi naturali e disagi del traffico non sono ancora integrati.",
      "profiles": ["Profilo di viaggio (facoltativo)", "Generale", "Famiglia", "Affari", "Outdoor", "Viaggio accessibile"],
      "testPush": "Invia notifica di prova",
      "testPushAccepted": "Il servizio push ha accettato il test. Controlla la notifica su questo dispositivo."
    }
  };
  const catalog = [
    [['SOS, HELP ME, Meldungen, Checklisten, Tipps','SOS, HELP ME, news, checklists, tips','SOS, HELP ME, actualités, listes, conseils','SOS, HELP ME, notizie, liste, consigli'], ['✓','✓']],
    [['Taxi und Uber','Taxi and Uber','Taxi et Uber','Taxi e Uber'],[
      ['Anbieterlinks','Provider links','Liens','Link'],['Anbieterlinks und Preise','Links and estimates','Liens et estimations','Link e stime']]],
    [['LIVE VIEW','LIVE VIEW','LIVE VIEW','LIVE VIEW'],[
      ['2 Kameras · 5 km · Single','2 cameras · 5 km · Single','2 caméras · 5 km · Single','2 webcam · 5 km · Single'],
      ['Weltweit · 250 km · Quad / Matrix · Zeitraffer · Favoriten · Auto-Refresh','Worldwide · 250 km · Quad / Matrix · timelapse · favourites · auto-refresh','Monde · 250 km · Quad / Matrix · accéléré · favoris · actualisation auto','Mondo · 250 km · Quad / Matrix · timelapse · preferiti · aggiornamento auto']]],
    [['AE INTELLIGENCE','AE INTELLIGENCE','AE INTELLIGENCE','AE INTELLIGENCE'],[
      ['Begrenzt','Limited','Limitée','Limitata'],['Erweitert','Extended','Étendue','Estesa']]],
    [['TRAVEL REPORT & PDF','TRAVEL REPORT & PDF','TRAVEL REPORT & PDF','TRAVEL REPORT e PDF'],[
      '—',['10 Berichte / Monat','10 reports / month','10 rapports / mois','10 rapporti / mese']]],
    [['SMART ALERT','SMART ALERT','SMART ALERT','SMART ALERT'],['—',['5 Reiseziele','5 destinations','5 destinations','5 destinazioni']]],
  ];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const url = value => {
    try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; }
    catch { return ''; }
  };
  const storageKey = 'ss135-reports';
  const protectedStorage=document.querySelector('meta[name="alpine-report-archive-key"]')!==null;
  let config;
  let draft;
  let memory = [];
  const fromBase64=value=>Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),char=>char.charCodeAt(0));
  const toBase64=buffer=>btoa(Array.from(new Uint8Array(buffer),byte=>String.fromCharCode(byte)).join(''));
  async function fetchWithTimeout(url,options,ms){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),ms);
    try{return await fetch(url,{signal:controller.signal,...options});}
    finally{clearTimeout(timer);}
  }
  async function storageSession(){
    const response=await fetchWithTimeout('/app/report-storage',{cache:'no-store',redirect:'manual'},5000);
    if(response.type==='opaqueredirect'||[401,403].includes(response.status))throw Error('Report access expired');
    if(!response.ok) throw Error('Report storage unavailable');
    const session=await response.json();
    if(![session.scope,session.key].every(value=>/^[A-Za-z0-9_-]{43}$/.test(value??''))) throw Error('Report storage unavailable');
    return session;
  }
  const initialScope=protectedStorage?storageSession().then(session=>session.scope,()=>null):null;
  async function reportVault(){
    if(!await window.alpineReportQuarantine) throw Error('Legacy report archive unavailable');
    const session=await storageSession();
    if(session.scope!==await initialScope) throw Error('Report account changed');
    return {
      address:'ae-report-v1:'+session.scope,
      key:await crypto.subtle.importKey('raw',fromBase64(session.key),'AES-GCM',false,['encrypt','decrypt'])
    };
  }
  async function openReports({address,key},stored){
      if(stored===null) return [];
      const sealed=JSON.parse(stored);
      const plain=await crypto.subtle.decrypt({
        name:'AES-GCM',iv:fromBase64(sealed.iv),additionalData:new TextEncoder().encode(address)
      },key,fromBase64(sealed.data));
      const records=JSON.parse(new TextDecoder().decode(plain));
      if(!Array.isArray(records)) throw Error('Invalid encrypted report records');
      return records;
  }
  async function rows() {
    if(protectedStorage){
      const vault=await reportVault();
      return openReports(vault,localStorage.getItem(vault.address));
    }
    try { const saved = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(saved) ? saved : []; }
    catch { return memory; }
  }
  async function save(update) {
    if(protectedStorage){
      const vault=await reportVault();
      const {address,key}=vault;
      for(let attempt=0;attempt<3;attempt++){
        const prior=localStorage.getItem(address);
        const items=update(await openReports(vault,prior));
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const data=await crypto.subtle.encrypt({
          name:'AES-GCM',iv,additionalData:new TextEncoder().encode(address)
        },key,new TextEncoder().encode(JSON.stringify(items)));
        if(prior!==localStorage.getItem(address)) continue;
        localStorage.setItem(address,JSON.stringify({iv:toBase64(iv),data:toBase64(data)}));
        return true;
      }
      return false;
    }
    const items=update(await rows());
    memory = items;
    try { localStorage.setItem(storageKey, JSON.stringify(items)); return true; }
    catch { return false; }
  }
  const t = (lang, id) => (I[lang] || I.en)[id];
  const lng = lang => ['de','en','fr','it'].includes(lang) ? lang : 'en';
  const dt = (value, lang) => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString(lng(lang)) : t(lang,'unknownDate');
  const title = place => [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', ');
  const day = () => new Date().toISOString().slice(0, 10);
  const reportLabels={
    de:['Bericht erstellen','Bitte Abreiseort und Reiseziel aus den Treffern auswählen.','Ausgewählt','KI-Empfehlungen werden geladen …','KI-Empfehlungen sind derzeit nicht verfügbar.'],
    en:['Create report','Please select both places from the results.','Selected','Loading AI recommendations …','AI recommendations are currently unavailable.'],
    fr:['Créer le rapport','Sélectionnez les deux lieux parmi les résultats.','Sélectionné','Chargement des recommandations IA…','Les recommandations IA sont momentanément indisponibles.'],
    it:['Crea rapporto','Seleziona entrambi i luoghi tra i risultati.','Selezionato','Caricamento dei consigli IA…','I consigli IA non sono al momento disponibili.']
  };
  const lock = '<span class="ss135-lock" aria-hidden="true"></span>';
  const field = (label, name, type, attributes = '') => `<label>${label}<input class="city-input" name="${name}" type="${type}" ${attributes}></label>`;
  const button = (label, attrs = '') => `<button class="btn soft" type="button" ${attrs}>${label}</button>`;
  const head = (lang, name) => `<button class="back" data-go="more">${({ de:'Zurück', en:'Back', fr:'Retour', it:'Indietro' })[lng(lang)]}</button><section class="ss-gold-heading"><h1 class="top-title">${name}</h1></section>`;

  function comparison(lang) {
    const index = ['de','en','fr','it'].indexOf(lng(lang));
    const v = names => Array.isArray(names) ? names[index] : names;
    return head(lang, 'AE PREMIUM') + `<section class="panel ss135-panel">
      <p>${t(lang,'planned')}</p>
      <table class="ss135-comparison"><thead><tr><th scope="col">${v(['Funktion','Feature','Fonction','Funzione'])}</th><th scope="col">FREE</th><th scope="col">PREMIUM</th></tr></thead>
      <tbody>${catalog.map(([feature, values]) => `<tr><th scope="row">${v(feature)}</th><td>${v(values[0])}</td><td>${v(values[1])}</td></tr>`).join('')}</tbody></table>
      <div class="ss135-actions">${button(t(lang,'report'),'data-go="travelreport"')}${button(t(lang,'alert'),'data-go="smartalert"')}</div></section>`;
  }
  function page(lang, alert) {
    const searchField=name=>`<div data-ss135-lookup="${name}">
      ${field(t(lang,name),name,'search','maxlength="120" required autocomplete="off"')}
      ${button(t(lang,'find'),'data-ss135-find')}
      <p role="status" data-ss135-lookup-status></p>
      <div ${name==='destination'?'data-ss135-places':'data-ss135-origin-places'} data-ss135-lookup-results></div>
    </div>`;
    return head(lang, lock + t(lang, alert ? 'alert' : 'report')) + `<section class="panel ss135-panel" data-ss135="${alert ? 'alert' : 'report'}">
      ${alert ? `<p>${t(lang,'alertNotice')}</p><p>${t(lang,'coverage')}</p><p>${t(lang,'serverPrivacy')}</p>` : `<p>${t(lang,'localPrivacy')}</p>`}
      <form>${alert?field(t(lang,'destination'),'destination','search','maxlength="120" required'):`${searchField('origin')}${searchField('destination')}`}
      <div class="ss135-fields">${field(t(lang,'arrival'),'start','date','required')}${field(t(lang,'departure'),'end','date','required')}</div>
      ${alert ? '' : `${field(t(lang,'accommodation'),'stay','text','maxlength="160"')}${field(t(lang,'preferences'),'preferences','text','maxlength="240"')}
      <label>${t(lang,'profiles')[0]}<select class="country-select" name="profile">${['general','family','business','outdoor','accessibility'].map(
        (id,index)=>`<option value="${id}">${t(lang,'profiles')[index+1]}</option>`).join('')}</select></label>
      <label><input name="ai" type="checkbox"> ${t(lang,'aiConsent')}</label>`}
      <button class="btn" type="submit">${alert?t(lang,'find'):reportLabels[lng(lang)][0]}</button>${alert?'<div data-ss135-places></div>':''}
      </form><p role="status" data-ss135-status></p>${alert ? '<div class="ss135-actions" data-ss135-settings></div><div data-ss135-history></div>' : '<p role="status" data-ss135-storage-status></p><div data-ss135-saved></div>'}</section>`;
  }
  async function json(target, options = {}) {
    const response = await fetchWithTimeout(target,options,12000);
    if (!response.ok) throw Error(String(response.status));
    return response.json();
  }
  function configuration() {
    config ??= json('./v135-config.json').catch(() => null);
    return config;
  }
  const recentFeeds = new Map();
  function feed(name) {
    const cached = recentFeeds.get(name);
    if (cached && Date.now() < cached.expires) return cached.result;
    const entry = { expires:Date.now()+300000, result:null };
    entry.result = json('./'+name).catch(error => {
      if (recentFeeds.get(name) === entry) recentFeeds.delete(name);
      throw error;
    });
    recentFeeds.set(name,entry);
    return entry.result;
  }
  async function api(path, method='GET', body) {
    const settings = await configuration();
    if (settings?.api !== '/api/v135') throw Error('unavailable');
    return json(settings.api + path, {
      method, credentials:'same-origin',
      ...(body === undefined ? {} : { headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
    });
  }
  async function reportGrant(body) {
    const deadline = performance.now() + 45000;
    const payload = JSON.stringify(body);
    let transientRetries = 0;
    while (performance.now() < deadline) {
      let response;
      try {
        response = await fetchWithTimeout('/api/v135/report', {
          method:'POST', credentials:'same-origin',
          headers:{'Content-Type':'application/json'}, body:payload
        },Math.max(1,Math.ceil(deadline-performance.now())));
      } catch (error) {
        if (++transientRetries > 1 || performance.now() >= deadline) throw error;
      }
      if (response?.ok && response.status !== 202) return response.json();
      if (response && response.status !== 202 &&
          (![502,503,504].includes(response.status) || ++transientRetries > 1)) throw Error(String(response.status));
      const seconds = Number(response?.headers.get('Retry-After')) || 1;
      await new Promise(resolve => setTimeout(resolve,
        Math.max(0,Math.min(3000,Math.max(1000,seconds*1000),deadline-performance.now()))));
    }
    throw Error('report_timeout');
  }
  function sources(items, lang) {
    return items.map(item => `<li>${escape(item.text)}
      ${item.preview && url(item.href) ? `<a href="${escape(url(item.href))}" target="_blank" rel="noopener noreferrer"><img class="ss135-preview" src="${escape(item.preview)}" alt="${escape(item.text)}" loading="lazy"></a>` : ''}
      <small class="ss135-source">${t(lang,'source')}:
      ${url(item.href) ? `<a href="${escape(url(item.href))}" target="_blank" rel="noopener noreferrer">${escape(item.source)}</a>` : escape(item.source)}
      · ${escape(dt(item.update, lang))}</small></li>`).join('');
  }
  function sectionBody(section,report,lang){
    if(section.items.length)return `<ul class="ss135-pre">${sources(section.items,lang)}</ul>`;
    const text=section.id==='ai'&&report.aiState==='pending'?reportLabels[lng(lang)][3]:
      section.id==='ai'&&report.aiState==='unavailable'?reportLabels[lng(lang)][4]:t(lang,'missing');
    return `<p>${text}</p>`;
  }
  function draw(root, report, lang) {
    root.parentElement.querySelector('.ss135-report')?.remove();
    root.ss135ReportId = report.id;
    const node = document.createElement('section');
    node.className = 'panel ss135-panel ss135-report';
    node.innerHTML = `<h2>ALPINE EYE · ${escape(report.destination)}</h2><p>${escape(report.origin)} → ${escape(report.destination)} · ${escape(report.start)} – ${escape(report.end)}</p>
      <small>${t(lang,'created')} · ${escape(dt(report.created,lang))}</small>
      ${report.preview ? `<p>${t(lang,'preview')}</p>` : ''}
      ${report.stay ? `<p>${t(lang,'accommodation')} · ${escape(report.stay)}</p>` : ''}${report.preferences ? `<p>${t(lang,'preferences')} · ${escape(report.preferences)}</p>` : ''}
      ${report.sections.map(section => `<article data-ss135-section="${escape(section.id)}"><h3>${t(lang,section.id)}</h3>${sectionBody(section,report,lang)}
      ${section.id === 'safety' && section.items.length ? '<p>' + t(lang,'nationalOnly') + '</p>' : section.id === 'webcams' ? button('LIVE VIEW','data-ss135-camera') : section.id === 'weather' && section.items.length ? '<p>' + t(lang,'noWeatherWarning') + '</p>' : ''}</article>`).join('')}
      <p><small>${t(lang,'reportNotice')}</small></p>
      <div class="ss135-actions">${button(t(lang,'save'),'data-ss135-save')}${button(t(lang,'share'),'data-ss135-share')}${button(t(lang,'print'),'data-ss135-print')}</div>`;
    root.after(node);
    const camera=node.querySelector('[data-ss135-camera]');
    if(camera) camera.onclick=()=>root.ss135Bridge.camera(report.place);
    node.querySelector('[data-ss135-save]').onclick = async () => {
      const stored = {...report,aiState:report.aiState==='pending'?'unavailable':report.aiState,sections:report.sections.map(section =>
        ({...section,items:section.items.map(({preview,...item})=>item)}))};
      try{
        const ok = await save(items=>[stored,...items.filter(x => x.id !== report.id)].slice(0,30));
        storageStatus(root,lang,ok);
        await saved(root,lang);
      }catch(error){storageStatus(root,lang,false);root.ss135Bridge.diagnose?.('storage_save',error);}
    };
    node.querySelector('[data-ss135-print]').onclick = () => {
      document.body.classList.add('ss135-print');
      window.addEventListener('afterprint', () => document.body.classList.remove('ss135-print'), { once:true });
      window.print();
    };
    node.querySelector('[data-ss135-share]').onclick = async () => {
      const text = node.innerText.trim();
      try {
        if (navigator.share) await navigator.share({ title:report.destination, text });
        else await navigator.clipboard.writeText(text);
      } catch (error) {
        if(error.name!=='AbortError'&&root.isConnected){
          storageStatus(root,lang,false);
          root.ss135Bridge.diagnose?.('report_share',error);
        }
      }
    };
  }
  async function enrichReport(root,report,values,lang){
    const section=report.sections.find(value=>value.id==='ai');
    let response;
    try{
      if(!report.preview)response=await reportGrant({
        country:report.place.country_code,city:report.place.name,start:report.start,end:report.end,
        lang:lng(lang),ai:true,profile:values.profile
      });
    }catch(error){root.ss135Bridge.diagnose?.('report_ai',error);}
    if(typeof response?.text==='string'&&response.text.trim()){
      section.items=[item(response.text,'AE INTELLIGENCE','',response.created)];
      report.aiState='ready';
    }else report.aiState='unavailable';
    if(root.isConnected&&root.ss135ReportId===report.id){
      root.nextElementSibling?.querySelector('[data-ss135-section="ai"]')?.lastElementChild
        ?.replaceWith(document.createRange().createContextualFragment(sectionBody(section,report,lang)));
    }
  }
  function storageStatus(root,lang,success){
    if(!root.isConnected)return;
    root.querySelector('[data-ss135-storage-status]').textContent=success?t(lang,'saved'):({
      de:'Gespeicherte Reiseberichte sind derzeit nicht verfügbar.',
      en:'Saved travel reports are currently unavailable.',
      fr:'Les rapports de voyage enregistrés sont momentanément indisponibles.',
      it:'I rapporti di viaggio salvati non sono al momento disponibili.'
    })[lng(lang)];
  }
  async function saved(root, lang) {
    const host = root.querySelector('[data-ss135-saved]');
    const revision=host.ss135Revision=(host.ss135Revision??0)+1;
    let reports;
    try{reports=await rows();}
    catch(error){
      if(root.isConnected&&host.ss135Revision===revision){
        host.replaceChildren();
        storageStatus(root,lang,false);
        root.ss135Bridge.diagnose?.('storage_list',error);
      }
      return;
    }
    if(!root.isConnected||host.ss135Revision!==revision) return;
    host.innerHTML = reports.length ? `<h3>${t(lang,'saved')}</h3>` : '';
    for (const report of reports) {
      const row = document.createElement('div');
      row.className = 'ss135-actions';
      row.innerHTML = button(escape(report.destination)) + button(t(lang,'delete'));
      row.firstElementChild.onclick = () => draw(root, report, lang);
      row.lastElementChild.onclick = async () => {
        try{
          if (!await save(items=>items.filter(x => x.id !== report.id))){
            storageStatus(root,lang,false);
            return;
          }
          if (draft?.id === report.id) draft = null;
          if (root.ss135ReportId === report.id) root.nextElementSibling?.remove();
          await saved(root,lang);
        }catch(error){storageStatus(root,lang,false);root.ss135Bridge.diagnose?.('storage_delete',error);}
      };
      host.append(row);
    }
  }
  if(protectedStorage){
    let checkRevision=0;
    function concealReports(conceal){
      for(const element of document.querySelectorAll('.ss135-report,[data-ss135-saved]')){
        element.style.visibility=conceal?'hidden':'';
      }
    }
    async function recheckReportSession(){
      const revision=++checkRevision;
      let changed=false;
      try{
        const session=await storageSession();
        const initial=await initialScope;
        if(revision!==checkRevision||document.hidden)return;
        if(session.scope===initial){
          concealReports(false);
          return;
        }
        changed=initial!==null;
      }catch(error){
        if(revision!==checkRevision||document.hidden)return;
        changed=error.message==='Report access expired';
      }
      if(!changed){
        // A read failure cannot authenticate another account. Keep private
        // reports concealed while leaving the independent place forms alive.
        concealReports(true);
        return;
      }
      draft=null;
      document.querySelector('.ss135-report')?.remove();
      document.querySelector('[data-ss135-saved]')?.replaceChildren();
      location.reload();
    }
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible') void recheckReportSession();
      else{checkRevision++;concealReports(true);}
    });
    window.addEventListener('pagehide',()=>concealReports(true));
    window.addEventListener('pageshow',event=>{if(event.persisted) void recheckReportSession();});
  }
  const item = (text, source, href, update) => ({ text, source, href, update });
  async function report(root, values, place, lang) {
    const params = new URLSearchParams({ lat:place.latitude, lon:place.longitude, radius:10 });
    const configured = (await configuration())?.api === '/api/v135';
    const [official, news, cameras, weather] = await Promise.allSettled([
      feed('multi-advisories.json'), feed('news.json'), json(root.ss135Bridge.cameraApi + '/cameras?' + params),
      configured ? api('/weather','POST',{lat:place.latitude,lon:place.longitude,start:values.start,end:values.end}) : Promise.resolve(null)
    ]);
    const now = new Date().toISOString();
    const code = place.country_code;
    const levels = {
      de:['Normale Vorsicht','Erhöhte Vorsicht','Nicht notwendige Reisen vermeiden','Reisen vermeiden'],
      en:['Normal precautions','Exercise increased caution','Avoid non-essential travel','Avoid all travel'],
      fr:['Précautions normales','Prudence accrue','Éviter les voyages non essentiels','Éviter tout voyage'],
      it:['Precauzioni normali','Maggiore prudenza','Evitare viaggi non essenziali','Evitare tutti i viaggi']
    };
    const officialItems = Object.entries(official.value?.sources || {}).flatMap(([name, data]) => {
      const row = data.countries?.[code];
      const level = levels[lng(lang)][row?.level];
      return row && level && url(row.url) ? [item(level, name === 'CA' ? 'Travel.gc.ca' : 'Smartraveller',row.url,row.updated)] : [];
    });
    const localNews = (news.value?.countries?.[code]?.languages?.[lang === 'de' ? 'de' : 'en']?.items || [])
      .filter(x => url(x.url) && Number.isFinite(Date.parse(x.published)) && Date.now() - Date.parse(x.published) <= 7*86400000 &&
        Date.parse(x.published) <= Date.now() + 300000 && String(x.title).toLocaleLowerCase().includes(place.name.toLocaleLowerCase()))
      .slice(0,5).map(x => item(x.title,x.source,x.url,x.published));
    const cameraItems = (cameras.value?.webcams || []).slice(0,6).map(camera => {
      const entry = item(camera.title,camera.providerName || 'Windy',camera.urls?.detail,camera.lastUpdatedOn);
      const preview = url(camera.images?.current?.preview || camera.images?.current?.icon);
      if (preview && new URL(preview).hostname === 'imgproxy.windy.com') entry.preview = preview;
      return entry;
    });
    const country = root.ss135Bridge.countries.find(c => c.code === code);
    const emergency = country?.emergency_verified && url(country.source)
      ? [item([country.general,country.police,country.fire,country.ambulance].filter(Boolean).join(' · '),'SMART SECURITY',country.source,country.checked_on)]
      : [];
    const check = root.ss135Bridge.checklist(values).map(text => item(text,'SMART SECURITY','',now));
    const weatherItems = (weather.value?.days || []).map(x => item(
      x.date + ' · ' + x.min + '–' + x.max + ' °C · ' + x.rain + ' mm',
      'Open-Meteo', 'https://open-meteo.com/', weather.value.checked));
    const sections = [['safety',officialItems.slice(0,1)],['official',officialItems],['news',localNews],['weather',weatherItems],['fares',[]],['webcams',cameraItems],['hospitals',[]],['emergency',emergency],['culture',[]],['ai',[]],['checklist',check]];
    return { id:crypto.randomUUID(), place, destination:title(place), origin:values.origin, stay:values.stay, preferences:values.preferences,
      start:values.start, end:values.end, created:now, preview:!configured, sections:sections.map(([id,items]) => ({id,items})) };
  }
  async function alerts(root, lang) {
    const host = root.querySelector('[data-ss135-history]');
    const status = root.querySelector('[role=status]');
    let data;
    try { data = await api('/alerts'); } catch { status.textContent = t(lang,'unavailable'); return; }
    if (!root.isConnected) return;
    host.innerHTML = `<h3>${t(lang,'notifications')}</h3><ul>${sources(data.events.map(event =>
      item(event.place + ' · ' + (event.headline || (
        {de:['Normale Vorsicht','Erhöhte Vorsicht','Nicht notwendige Reisen vermeiden','Reisen vermeiden'],
         en:['Normal precautions','Exercise increased caution','Avoid non-essential travel','Avoid all travel'],
         fr:['Précautions normales','Prudence accrue','Éviter les voyages non essentiels','Éviter tout voyage'],
         it:['Precauzioni normali','Maggiore prudenza','Evitare viaggi non essenziali','Evitare tutti i viaggi']}[lng(lang)][event.level] || event.source
      )), event.source, event.url, event.updated || event.created)),lang)}</ul>`;
    for (const target of data.targets) {
      const row = document.createElement('div');
      row.className = 'ss135-actions';
      row.innerHTML = `<span>${escape(target.place)} · ${escape(target.start)} – ${escape(target.end)}</span>` + button(t(lang,'stopMonitoring'));
      row.lastElementChild.onclick = async () => {
        try { await api('/alerts/' + encodeURIComponent(target.id),'DELETE'); await alerts(root,lang); }
        catch { status.textContent = t(lang,'unavailable'); }
      };
      host.prepend(row);
    }
    const settings = root.querySelector('[data-ss135-settings]');
    settings.innerHTML = button(t(lang,'deleteAccount'),'data-ss135-delete');
    settings.querySelector('button').onclick = async () => {
      if (!window.confirm(t(lang,'deleteAccount') + '?')) return;
      try { await api('/account','DELETE'); await alerts(root,lang); }
      catch { status.textContent = t(lang,'unavailable'); }
    };
    if (data.emailAvailable) {
      settings.insertAdjacentHTML('afterbegin',button(t(lang,data.emailEnabled ? 'disableEmail' : 'enableEmail'),'data-ss135-email'));
      settings.querySelector('[data-ss135-email]').onclick = async () => {
        try {
          await api('/email',data.emailEnabled ? 'DELETE' : 'POST',data.emailEnabled ? undefined : {consent:true});
          await alerts(root,lang);
        } catch { status.textContent = t(lang,'unavailable'); }
      };
    }
    if (!data.pushKey) return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      if (!settings.parentElement.querySelector('[data-ss135-push-help]')) {
        settings.insertAdjacentHTML('afterend','<p data-ss135-push-help>' + t(lang,'iosPush') + '</p>');
      }
      return;
    }
    settings.parentElement.querySelector('[data-ss135-push-help]')?.remove();
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration || !root.isConnected) return;
    const subscription = await registration.pushManager.getSubscription();
    settings.insertAdjacentHTML('afterbegin',button(t(lang,subscription ? 'disablePush' : 'enablePush'),'data-ss135-push'));
    if (data.staging && subscription) {
      settings.insertAdjacentHTML('beforeend',button(t(lang,'testPush'),'data-ss135-test-push'));
      settings.querySelector('[data-ss135-test-push]').onclick = async event => {
        const control=event.currentTarget;
        control.disabled=true;
        try {
          await api('/staging/push-test','POST',{endpoint:subscription.endpoint});
          status.textContent=t(lang,'testPushAccepted');
        } catch { status.textContent=t(lang,'unavailable'); }
        finally { control.disabled=false; }
      };
    }
    settings.querySelector('[data-ss135-push]').onclick = async () => {
      try {
        if (subscription) {
          await api('/push','DELETE',{endpoint:subscription.endpoint});
          await subscription.unsubscribe();
        } else {
          const registered = await registration.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:data.pushKey });
          try { await api('/push','POST',registered.toJSON()); } catch (e) { await registered.unsubscribe(); throw e; }
        }
        await alerts(root,lang);
      } catch { status.textContent = t(lang,'unavailable'); }
    };
  }
  function validPlaces(raw){
    return raw.filter(place=>place&&typeof place.name==='string'&&place.name.trim()&&
      typeof place.country_code==='string'&&/^[a-z]{2}$/i.test(place.country_code)&&
      Number.isFinite(place.latitude)&&Number.isFinite(place.longitude))
      .map(place=>({...place,country_code:place.country_code.toUpperCase(),
        admin1:typeof place.admin1==='string'?place.admin1:'',
        country:typeof place.country==='string'?place.country:''}));
  }
  function placeError(lang,error){
    return error.message==='place_access_required'?({
      de:'Die Sitzung kann nicht bestätigt werden. Bitte erneut anmelden.',
      en:'The session could not be verified. Please sign in again.',
      fr:'La session n’a pas pu être vérifiée. Veuillez vous reconnecter.',
      it:'Impossibile verificare la sessione. Accedi di nuovo.'
    })[lng(lang)]:t(lang,'unavailable');
  }
  function mountPlaceLookup(group,bridge){
    const {lang}=bridge;
    const field=group.querySelector('input');
    const button=group.querySelector('[data-ss135-find]');
    const status=group.querySelector('[data-ss135-lookup-status]');
    const results=group.querySelector('[data-ss135-lookup-results]');
    let selected,controller;
    function reset(){
      controller?.abort();
      controller=null;
      selected=null;
      status.textContent='';
      results.replaceChildren();
      button.disabled=false;
    }
    field.addEventListener('input',reset);
    field.addEventListener('keydown',event=>{
      if(event.key==='Enter'){event.preventDefault();button.click();}
    });
    button.onclick=async()=>{
      reset();
      const query=field.value.trim();
      if(!query){status.textContent=t(lang,'missing');return;}
      const request=controller=new AbortController();
      const current=()=>group.isConnected&&controller===request&&!request.signal.aborted;
      button.disabled=true;
      status.textContent='…';
      try{
        const raw=await bridge.places(query,request.signal);
        if(!current())return;
        const places=validPlaces(raw);
        const buttons=document.createDocumentFragment();
        for(const place of places.slice(0,8)){
          const choice=document.createElement('button');
          choice.type='button';
          choice.className='btn soft full';
          choice.textContent=title(place);
          choice.onclick=()=>{
            if(!current())return;
            selected=place;
            field.value=title(place);
            results.replaceChildren();
            status.textContent=reportLabels[lng(lang)][2]+': '+title(place);
          };
          buttons.append(choice);
        }
        results.replaceChildren(buttons);
        status.textContent=t(lang,places.length?'confirm':'missing');
        bridge.diagnose?.('place_rendered',{field:field.name,received:raw.length,valid:places.length,displayed:results.children.length});
      }catch(error){
        if(current()){
          status.textContent=placeError(lang,error);
          bridge.diagnose?.('place_lookup_'+field.name,error);
        }
      }finally{if(current())button.disabled=false;}
    };
    return ()=>selected;
  }
  function mountReport(root,bridge){
    const {lang}=bridge;
    const form=root.querySelector('form');
    const origin=mountPlaceLookup(form.querySelector('[data-ss135-lookup="origin"]'),bridge);
    const destination=mountPlaceLookup(form.querySelector('[data-ss135-lookup="destination"]'),bridge);
    const submit=form.querySelector('[type=submit]');
    const status=root.querySelector('[data-ss135-status]');
    let revision=0,busy=false;
    form.addEventListener('input',()=>{revision++;status.textContent='';});
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(busy)return;
      const start=origin(),place=destination();
      if(!start||!place){status.textContent=reportLabels[lng(lang)][1];return;}
      const values=Object.fromEntries(new FormData(form));
      if(!values.start||!values.end||values.end<values.start){status.textContent=t(lang,'invalid');return;}
      values.origin=title(start);
      const request=++revision;
      const current=()=>form.isConnected&&revision===request;
      busy=submit.disabled=true;
      status.textContent='…';
      try{
        const result=await report(root,values,place,lang);
        if(!current())return;
        if(values.ai==='on')result.aiState='pending';
        draft=result;
        draw(root,result,lang);
        status.textContent='';
        if(values.ai==='on')void enrichReport(root,result,values,lang);
      }catch(error){
        if(current()){
          status.textContent=t(lang,'unavailable');
          bridge.diagnose?.('report_create',error);
        }
      }finally{
        busy=false;
        if(root.isConnected)submit.disabled=false;
      }
    });
    void saved(root,lang);
    if(draft)draw(root,draft,lang);
  }
  function mount(root, bridge) {
    if (!root || root.ss135Bridge) return;
    root.ss135Bridge = bridge;
    const { lang } = bridge;
    const alert = root.dataset.ss135 === 'alert';
    if(!alert){mountReport(root,bridge);return;}
    alerts(root,lang).catch(() => {});
    const form = root.querySelector('form');
    const status = root.querySelector('[data-ss135-status]');
    const submit=form.querySelector('[type=submit]');
    const choices=form.querySelector('[data-ss135-places]');
    let revision = 0;
    let lookup;
    form.addEventListener('input', () => {
      revision++;
      lookup?.abort();
      choices.replaceChildren();
      status.textContent='';
      submit.disabled=false;
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if(submit.disabled)return;
      const request=++revision;
      lookup?.abort();
      const current=()=>form.isConnected&&request===revision;
      const values = Object.fromEntries(new FormData(form));
      choices.replaceChildren();
      if (!values.destination.trim() || !values.start || !values.end || values.end < values.start || (alert && values.end < day())) {
        status.textContent = t(lang,'invalid'); return;
      }
      const controller=lookup=new AbortController();
      submit.disabled = true;
      status.textContent = '…';
      let stage='place_lookup';
      try {
        const raw=await bridge.places(values.destination.trim(),controller.signal);
        if(!current())return;
        stage='place_mapping';
        const places=validPlaces(raw);
        stage='place_render';
        const buttons=document.createDocumentFragment();
        for (const place of places.slice(0,8)) {
          const entry = document.createElement('button');
          entry.type = 'button';
          entry.className = 'btn soft full';
          entry.textContent = title(place) + (alert ? ' · ' + t(lang,'startMonitoring') : '');
          entry.onclick = async () => {
            if(!current()||submit.disabled)return;
            choices.replaceChildren();
            submit.disabled = true;
            status.textContent = '…';
            try {
              await api('/alerts','POST',{ country:place.country_code, place:title(place), start:values.start, end:values.end });
              if(current()){status.textContent='';await alerts(root,lang);}
            } catch(error) {
              if(current()){
                status.textContent=t(lang,'unavailable');
                bridge.diagnose?.('report_create',error);
              }
            }
            finally { if (request === revision) submit.disabled = false; }
          };
          buttons.append(entry);
        }
        choices.replaceChildren(buttons);
        status.textContent=t(lang,places.length?'confirm':'missing');
        bridge.diagnose?.('place_rendered',{received:raw.length,valid:places.length,displayed:choices.children.length});
      } catch(error) {
        if(current()&&!controller.signal.aborted){
          bridge.diagnose?.(stage,error);
          status.textContent=placeError(lang,error);
        }
      }
      finally { if(current())submit.disabled=false; }
    });
  }
  window.ss135 = { comparison, page, mount };
})();

(() => {
  const key = 'ss135-camera-favorites';
  const labels = {
    de:['Kamera merken','Kamera entfernen','Kamera-Favoriten','Automatisch aktualisieren'],
    en:['Favourite camera','Remove favourite','Favourite cameras','Refresh automatically'],
    fr:['Ajouter aux favoris','Retirer des favoris','Webcams favorites','Actualiser automatiquement'],
    it:['Aggiungi ai preferiti','Rimuovi dai preferiti','Webcam preferite','Aggiorna automaticamente']
  };
  let memory = [];
  const list = () => {
    try { const rows = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(rows) ? rows : []; }
    catch { return memory; }
  };
  const save = rows => {
    memory = rows;
    try { localStorage.setItem(key,JSON.stringify(rows)); } catch {}
  };
  let timer;
  function mount(form, lang) {
    clearInterval(timer);
    if (!form) return;
    const copy = labels[lang] || labels.en;
    const area = document.createElement('details');
    area.className = 'ss132-details';
    const heading = document.createElement('summary');
    heading.textContent = copy[2];
    const items = document.createElement('div');
    items.className = 'ss135-actions';
    area.append(heading,items);
    const label = document.createElement('label');
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    label.append(toggle,document.createTextNode(' ' + copy[3]));
    form.append(label,area);
    const redraw = () => {
      items.replaceChildren();
      for (const saved of list()) {
        const link = document.createElement('a');
        try {
          const url = new URL(saved.url);
          if (url.protocol !== 'https:' || url.username || url.password) continue;
          link.href = url.href;
        } catch { continue; }
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'btn soft';
        link.textContent = saved.title;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'btn soft';
        remove.textContent = '×';
        remove.setAttribute('aria-label',copy[1] + ' · ' + saved.title);
        remove.onclick = () => { save(list().filter(x=>x.id!==saved.id)); redraw(); };
        items.append(link,remove);
      }
      area.hidden = items.childElementCount === 0;
      const ids = new Set(list().map(x=>x.id));
      for (const button of form.closest('#screen').querySelectorAll('[data-ss135-favorite]')) {
        showFavorite(button,ids.has(button.dataset.ss135Favorite),copy);
      }
    };
    form.ss135Favorites = redraw;
    let lastQuery;
    const fingerprint = () => JSON.stringify(['city','lat','lon','radius','provider'].map(name => form.elements[name].value));
    form.addEventListener('submit', () => { lastQuery = fingerprint(); });
    toggle.onchange = () => {
      clearInterval(timer);
      if (!toggle.checked) return;
      timer = setInterval(() => {
        if (!form.isConnected) { clearInterval(timer); return; }
        if (document.hidden || fingerprint() !== lastQuery || !form.elements.lat.value || !form.elements.lon.value) return;
        form.requestSubmit();
      },300000);
    };
    redraw();
  }
  function showFavorite(button, active, copy) {
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',copy[active ? 1 : 0]);
    button.textContent = active ? '★' : '☆';
  }
  function favorite(camera,detail,form,lang) {
    if (!detail || !form?.ss135Favorites || camera.id == null) return null;
    const copy = labels[lang] || labels.en;
    const id = camera.sourceId || (camera.provider || 'windy') + ':' + camera.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ss135-favorite';
    btn.dataset.ss135Favorite = id;
    btn.onclick = () => {
      const rows = list();
      save(rows.some(x=>x.id===id) ? rows.filter(x=>x.id!==id) :
        [{id,title:camera.title||'Webcam',url:detail.href},...rows].slice(0,30));
      form.ss135Favorites();
    };
    showFavorite(btn,list().some(x=>x.id===id),copy);
    return btn;
  }
  Object.assign(window.ss135,{ cameras:mount,favorite });
})();
