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
  async function fetchWithTimeout(url,options,ms,consume){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),ms);
    try{
      const response=await fetch(url,{signal:controller.signal,...options});
      return consume ? await consume(response) : response;
    }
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
  const reportCopy = {
    de:{
      login:'Für KI-Empfehlungen erneut anmelden.', premium:'KI-Empfehlungen setzen eine serverseitige PREMIUM-Berechtigung voraus.',
      limit:'Das KI-Kontingent ist derzeit ausgeschöpft.', denied:'KI-Anfrage abgelehnt. Der Basisbericht ist verfügbar.',
      warnings:'Amtliche Unwetterwarnungen', warningPage:'Aktuelle Warnungen direkt prüfen (London und Südostengland).',
      warningsEmpty:'Der regionale Feed enthielt zum Abrufzeitpunkt keine Warnungen. Vor der Reise erneut prüfen.',
      partial:'Prognose nur für die aufgeführten Tage.', outside:'Für den Reisezeitraum sind keine Prognosetage bestätigt.',
      forecast:'Offizielle Wettervorhersage direkt öffnen.', checked:'Geprüft', published:'Veröffentlicht', effective:'Gültig ab',
      warningDirectory:'Amtliche Warnübersicht öffnen.', medicalAdvice:'Nationale Reisehinweise zu Gesundheit und Versorgung prüfen.', customsAdvice:'Nationale Reisehinweise zu Gesetzen und Gepflogenheiten prüfen.',
      weatherUnavailable:'Wetterdaten konnten nicht bestätigt werden.', warningsUnavailable:'Warnungen konnten über den Feed nicht bestätigt werden.',
      documented:'Offizielle Referenz', provider:'Anbieterprognose', press:'Medienbericht · Ortsbezug über Titel',
      emergency:['Allgemeiner Notruf','Polizei','Feuerwehr','Rettungsdienst'],
      nhs:'Notaufnahmen im NHS-Verzeichnis suchen. NHS 111 hilft in England bei dringenden medizinischen Fragen.',
      taxi:'Richtwert für ein Londoner Black Cab zwischen Heathrow und der Innenstadt: £70–£120. Der Taxameterpreis kann abweichen.',
      uber:'Individuelle Uber-Schätzung beim Anbieter abrufen. Der Preis hängt von der konkreten Fahrt ab.',
      culture:'In der Londoner U-Bahn rechts auf der Rolltreppe stehen und Fahrgäste zuerst aussteigen lassen.',
      parisDining:'In Paris ist der Service in der Restaurantrechnung inbegriffen. Ein zusätzliches Trinkgeld ist freiwillig.',
      tipping:'In Restaurants zuerst prüfen, ob die Rechnung bereits eine Servicegebühr enthält. Trinkgeld ist freiwillig.'
    },
    en:{
      login:'Sign in again to request AI recommendations.', premium:'AI recommendations require a server-verified PREMIUM entitlement.',
      limit:'The AI allowance is currently exhausted.', denied:'The AI request was declined. The base report is available.',
      warnings:'Official severe weather warnings', warningPage:'Check current warnings directly for London and South East England.',
      warningsEmpty:'The regional feed contained no warnings when checked. Check again before travelling.',
      partial:'The forecast covers the listed dates only.', outside:'No forecast dates are confirmed for this trip.',
      forecast:'Open the official weather forecast.', checked:'Checked', published:'Published', effective:'Effective from',
      warningDirectory:'Open the official warning directory.', medicalAdvice:'Check national travel advice for health and medical care.', customsAdvice:'Check national travel advice for laws and customs.',
      weatherUnavailable:'Weather data could not be verified.', warningsUnavailable:'Warnings could not be verified through the feed.',
      documented:'Official reference', provider:'Provider forecast', press:'Media report · location matched by headline',
      emergency:['General emergency','Police','Fire','Ambulance'],
      nhs:'Find emergency departments in the NHS directory. NHS 111 provides urgent medical advice in England.',
      taxi:'Indicative London black cab fare between Heathrow and central London: £70–£120. The metered fare may vary.',
      uber:'Check Uber for an individual estimate. Prices depend on the specific journey.',
      culture:'On the London Underground, stand on the right of escalators and let passengers off before boarding.',
      parisDining:'In Paris, restaurant bills include service. Any extra tip is optional.',
      tipping:'At restaurants, check whether the bill already includes a service charge. Tipping is optional.'
    },
    fr:{
      login:'Reconnectez-vous pour demander des recommandations IA.', premium:'Les recommandations IA nécessitent un droit PREMIUM vérifié par le serveur.',
      limit:'Le quota IA est actuellement épuisé.', denied:'La demande IA a été refusée. Le rapport de base reste disponible.',
      warnings:'Alertes météo officielles', warningPage:'Consulter les alertes actuelles pour Londres et le sud-est de l’Angleterre.',
      warningsEmpty:'Aucune alerte ne figurait dans le flux régional lors de sa consultation. Vérifiez à nouveau avant le départ.',
      partial:'Prévisions limitées aux dates indiquées.', outside:'Aucune date de prévision confirmée pour ce séjour.',
      forecast:'Ouvrir les prévisions météo officielles.', checked:'Consulté', published:'Publié', effective:'Applicable dès le',
      warningDirectory:'Consulter le répertoire officiel des alertes.', medicalAdvice:'Consulter les conseils sanitaires du pays et les informations sur les soins.', customsAdvice:'Consulter les conseils sur les lois et les usages locaux.',
      weatherUnavailable:'Les données météo n’ont pas pu être confirmées.', warningsUnavailable:'Le flux n’a pas permis de confirmer les alertes.',
      documented:'Source officielle', provider:'Prévision du fournisseur', press:'Article de presse · lieu repéré dans le titre',
      emergency:['Urgences générales','Police','Pompiers','Ambulance'],
      nhs:'Trouvez les services d’urgence dans l’annuaire NHS. En Angleterre, le NHS 111 fournit des conseils médicaux urgents.',
      taxi:'Prix indicatif d’un taxi noir entre Heathrow et le centre de Londres : 70 à 120 £. Le montant au compteur peut varier.',
      uber:'Consultez Uber pour une estimation personnalisée. Le prix dépend du trajet.',
      culture:'Dans le métro londonien, tenez votre droite dans les escalators et laissez descendre les voyageurs avant de monter.',
      parisDining:'À Paris, le service est compris dans l’addition au restaurant. Un pourboire supplémentaire est facultatif.',
      tipping:'Au restaurant, vérifiez si le service figure déjà sur l’addition. Le pourboire est facultatif.'
    },
    it:{
      login:'Accedi di nuovo per richiedere i consigli IA.', premium:'I consigli IA richiedono un diritto PREMIUM verificato dal server.',
      limit:'La quota IA è al momento esaurita.', denied:'La richiesta IA è stata rifiutata. Il rapporto di base è disponibile.',
      warnings:'Allerte meteo ufficiali', warningPage:'Consulta le allerte aggiornate per Londra e il sud-est dell’Inghilterra.',
      warningsEmpty:'Il feed regionale non conteneva allerte al momento della verifica. Controlla di nuovo prima del viaggio.',
      partial:'Previsioni limitate alle date elencate.', outside:'Nessuna data di previsione confermata per questo viaggio.',
      forecast:'Apri le previsioni meteo ufficiali.', checked:'Consultato', published:'Pubblicato', effective:'In vigore dal',
      warningDirectory:'Apri l’elenco ufficiale delle allerte.', medicalAdvice:'Consulta le indicazioni sanitarie e sull’assistenza medica del paese.', customsAdvice:'Consulta le indicazioni sulle leggi e sulle consuetudini locali.',
      weatherUnavailable:'Non è stato possibile verificare i dati meteo.', warningsUnavailable:'Non è stato possibile verificare le allerte tramite il feed.',
      documented:'Fonte ufficiale', provider:'Previsione del fornitore', press:'Articolo di stampa · luogo individuato nel titolo',
      emergency:['Emergenze generali','Polizia','Vigili del fuoco','Ambulanza'],
      nhs:'Cerca i pronto soccorso nell’elenco NHS. In Inghilterra NHS 111 fornisce indicazioni mediche urgenti.',
      taxi:'Stima per un taxi nero tra Heathrow e il centro di Londra: 70–120 £. La tariffa a tassametro può variare.',
      uber:'Consulta Uber per una stima personalizzata. Il prezzo varia in base al tragitto.',
      culture:'Nella metropolitana di Londra, resta sulla destra delle scale mobili e lascia scendere i passeggeri prima di salire.',
      parisDining:'A Parigi il servizio è incluso nel conto del ristorante. Una mancia aggiuntiva è facoltativa.',
      tipping:'Al ristorante controlla se il conto include già il servizio. La mancia è facoltativa.'
    }
  };
  const copy = (lang,key) => reportCopy[lng(lang)][key];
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
    return fetchWithTimeout(target,options,12000,response=>{
      if (!response.ok) throw Error(String(response.status));
      return response.json();
    });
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
    entry.result = json(name.startsWith('/') ? name : './'+name).catch(error => {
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
          method:'POST', credentials:'same-origin', redirect:'manual',
          headers:{'Content-Type':'application/json'}, body:payload
        },Math.max(1,Math.ceil(deadline-performance.now())));
      } catch (error) {
        if (++transientRetries > 1 || performance.now() >= deadline) throw error;
      }
      if (response?.ok && response.status !== 202) return response.json();
      if (response && response.status !== 202 &&
          (![502,503,504].includes(response.status) || ++transientRetries > 1)) {
        if (response.type==='opaqueredirect' || response.status===401 ||
            (response.status>=300 && response.status<400)) throw Error('report_login');
        if (response.status===429) throw Error('report_limit');
        if (response.status===403) {
          const detail=await response.json().catch(()=>null);
          throw Error(detail?.error==='premium_required'?'report_premium':'report_denied');
        }
        throw Error('report_unavailable');
      }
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
      ${item.asOf ? ' · '+escape(copy(lang,item.asOf))+ ' ' : ' · '}
      ${escape(/^\d{4}-\d{2}-\d{2}$/.test(item.update) ? item.update : dt(item.update,lang))}${item.quality ? ' · '+escape(copy(lang,item.quality)) : ''}</small></li>`).join('');
  }
  function sectionBody(section,report,lang){
    const aiStates={report_login:'login',report_premium:'premium',report_limit:'limit',report_denied:'denied'};
    const aiText=section.id==='ai' && (aiStates[report.aiState] ? copy(lang,aiStates[report.aiState]) :
      report.aiState==='pending'?reportLabels[lng(lang)][3]:
      report.aiState==='unavailable'?reportLabels[lng(lang)][4]:null);
    const content=section.items.length ? `<ul class="ss135-pre">${sources(section.items,lang)}</ul>` :
      `<p>${escape(aiText || (section.note ? copy(lang,section.note) : t(lang,'missing')))}</p>`;
    return content+(section.items.length&&section.note ? `<p>${escape(copy(lang,section.note))}</p>` : '');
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
      ${report.sections.map(section => `<article data-ss135-section="${escape(section.id)}"><h3>${t(lang,section.id) || copy(lang,section.id)}</h3>${sectionBody(section,report,lang)}
      ${['safety','official'].includes(section.id) && section.items.length ? '<p>' + t(lang,'nationalOnly') + '</p>' : section.id === 'webcams' ? button('LIVE VIEW','data-ss135-camera') : ''}</article>`).join('')}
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
    let response,failure='unavailable';
    try{
      if(!report.preview)response=await reportGrant({
        country:report.place.country_code,city:report.place.name,start:report.start,end:report.end,
        lang:lng(lang),ai:true,profile:values.profile
      });
    }catch(error){
      if(['report_login','report_premium','report_limit','report_denied'].includes(error.message)) failure=error.message;
      root.ss135Bridge.diagnose?.('report_ai',error);
    }
    if(typeof response?.text==='string'&&response.text.trim()){
      section.items=[item(response.text,'AE INTELLIGENCE','',response.created)];
      report.aiState='ready';
    }else report.aiState=failure;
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
  const metOfficeWarnings='https://weather.metoffice.gov.uk/warnings-and-advice/uk-warnings';
  const verifiedReferences='2026-12-06';
  const reference=(text,source,href,update=verifiedReferences,quality='documented') =>
    ({...item(text,source,href,update),quality,asOf:'checked'});
  function londonDestination(place){
    return place.country_code==='GB' && /^london$/i.test(place.name) &&
      place.latitude>=51.25 && place.latitude<=51.75 && place.longitude>=-0.55 && place.longitude<=0.35;
  }
  function culturalReferences(place,lang,catalog){
    const entries=[];
    if(londonDestination(place))entries.push(
      reference(copy(lang,'culture'),'Visit London','https://www.visitlondon.com/traveller-information/getting-around-london/london-tube'),
      reference(copy(lang,'tipping'),'Visit London','https://www.visitlondon.com/traveller-information/essential-information/money/tipping')
    );
    if(place.country_code==='FR'&&/^paris$/i.test(place.name)&&Math.abs(place.latitude-48.857)<0.13&&Math.abs(place.longitude-2.352)<0.17){
      entries.push(reference(copy(lang,'parisDining'),'Paris je t’aime','https://parisjetaime.com/eng/article/prices-spending-tipping-a524'));
    }
    const direct=url(catalog?.[place.country_code]);
    if(direct){
      const target=new URL(direct);
      if(target.origin==='https://travel.gc.ca'&&/^\/destinations\/[a-z0-9-]+$/.test(target.pathname)){
        entries.push(reference(copy(lang,'customsAdvice'),'Travel.gc.ca',direct));
      }else if(target.origin==='https://www.gov.uk'&&target.pathname==='/foreign-travel-advice/canada/safety-and-security'){
        entries.push(reference(copy(lang,'customsAdvice'),'GOV.UK',direct));
      }
    }
    if(!entries.length)entries.push(reference(copy(lang,'customsAdvice'),'Travel.gc.ca','https://travel.gc.ca/destinations'));
    return entries;
  }
  async function londonWarnings(lang){
    const xml=await fetchWithTimeout('/api/news-rss?source=met-office-london',
      {credentials:'same-origin',redirect:'error',cache:'no-store'},8000,response=>{
        if(!response.ok) throw Error('warning_feed');
        return response.text();
      });
    const document=new DOMParser().parseFromString(xml,'application/xml');
    const channel=document.querySelector('rss > channel');
    if(document.querySelector('parsererror') || !channel?.querySelector('title')?.textContent.trim()){
      throw Error('warning_format');
    }
    const entries=[...channel.querySelectorAll('item')];
    const items=entries.flatMap(entry=>{
      const headline=entry.querySelector('title')?.textContent.trim();
      const href=url(entry.querySelector('link')?.textContent.trim());
      const published=entry.querySelector('pubDate')?.textContent.trim();
      if(!headline||!href||!Number.isFinite(Date.parse(published))) return [];
      const target=new URL(href);
      if(target.protocol!=='https:'||target.hostname!=='weather.metoffice.gov.uk'||
         !target.pathname.startsWith('/warnings-and-advice/uk-warnings')) return [];
      return [{...item(headline,'Met Office',href,published),quality:'documented',asOf:'published'}];
    }).slice(0,8);
    return {items,note:entries.length===0?'warningsEmpty':undefined,checked:new Date().toISOString()};
  }
  async function usWarnings(place){
    const params=new URLSearchParams({source:'nws',lat:place.latitude.toFixed(3),lon:place.longitude.toFixed(3)});
    const data=await json('/api/news-rss?'+params,{redirect:'error',cache:'no-store'});
    if(data?.type!=='FeatureCollection'||!Array.isArray(data.features)) throw Error('warning_format');
    const checked=new Date().toISOString();
    const items=data.features.flatMap(feature=>{
      const {headline,event,sent,expires,status}=feature?.properties??{};
      const href=url(feature?.id);
      if(!href||new URL(href).origin!=='https://api.weather.gov'||!new URL(href).pathname.startsWith('/alerts/')||
         status!=='Actual'||!Number.isFinite(Date.parse(sent))||!(Date.parse(expires)>Date.now())||
         typeof (headline||event)!=='string') return [];
      return [{...item((headline||event).slice(0,300),'US National Weather Service',href,sent),quality:'documented',asOf:'published'}];
    }).slice(0,8);
    return {items,note:data.features.length===0?'warningsEmpty':undefined,checked};
  }
  const fold = value => String(value??'').normalize('NFD').replace(/[̀-ͯ]/g,'')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  async function reportNews(configured){
    if(configured && location.pathname==='/app') {
      try{
        const published=await feed('/api/news-rss?source=published');
        if(published?.version===1&&published.countries&&Number.isFinite(Date.parse(published.fetched_at))) return published;
      }catch{ /* The packaged snapshot is independently available. */ }
    }
    return feed('news.json');
  }
  function localityNews(data,place,lang,country,scopeFor){
    if(!country||!scopeFor)return [];
    const block=data?.countries?.[place.country_code]?.languages;
    const locales=[...new Set([lng(lang),'en','de'])];
    const now=Date.now(),seen=new Set();
    const labels={
      national:['National','National','National','Nazionale'],
      regional:['Regional','Regional','Régional','Regionale'],
      local:['Lokal','Local','Local','Locale']
    };
    const languageIndex=['de','en','fr','it'].indexOf(lng(lang));
    const matches=locales.flatMap(locale=>block?.[locale]?.items||[])
      .filter(entry=>url(entry.url)&&typeof entry.title==='string'&&entry.source&&Number.isFinite(Date.parse(entry.published))&&
        now-Date.parse(entry.published)<=7*86400000&&Date.parse(entry.published)<=now+300000)
      .map(entry=>({entry,scope:scopeFor(country,place,entry)})).filter(row=>labels[row.scope])
      .sort((a,b)=>Date.parse(b.entry.published)-Date.parse(a.entry.published))
      .filter(({entry})=>{
        const identity=fold(entry.title);
        if(seen.has(identity)||seen.has(entry.url))return false;
        seen.add(identity);seen.add(entry.url);return true;
      });
    return Object.keys(labels).flatMap(scope=>{
      const entry=matches.find(row=>row.scope===scope)?.entry;
      return entry?[{...item(labels[scope][languageIndex]+' · '+entry.title,entry.source,entry.url,entry.published),
        quality:'press',asOf:'published'}]:[];
    });
  }
  const officialLocalSources={
    'FR:paris':{
      forecast:['Météo-France','https://meteofrance.com/previsions-meteo-france/paris/75000'],
      warnings:['Météo-France','https://vigilance.meteofrance.fr/fr/vigilance-accessible'],
      hospitals:['Urgences AP-HP','https://www.aphp.fr/vous-soigner/les-urgences/nos-services-daccueil-des-urgences-generales-et-specialisees'],
      taxi:['Ville de Paris · EUR','https://www.paris.fr/pages/taxis-51']
    },
    'CH:winterthur':{
      warnings:['MeteoSwiss','https://www.meteoswiss.admin.ch/weather/hazards.html'],
      hospitals:['Kantonsspital Winterthur','https://www.ksw.ch/fachabteilungen/notfallzentrum/']
    },
    'PT:faro':{
      forecast:['IPMA','https://www.ipma.pt/en/otempo/prev.localidade.hora'],
      warnings:['IPMA Faro','https://www.ipma.pt/en/otempo/prev-sam?p=FAR'],
      hospitals:['Direção-Geral da Saúde · Hospital de Faro','https://www.dgs.pt/planeamento-de-saude/hospitais/redes-referenciacao-hospitalar/rede-de-referenciacao-hospitalar-de-urgenciaemergencia-pdf.aspx#page=22']
    },
    'ZM:lusaka':{
      forecast:['Zambia Meteorological Department','https://zmd.gov.zm/weather/daily-table/lusaka/'],
      warnings:['Zambia Meteorological Department','https://zmd.gov.zm/alerts/'],
      hospitals:['Levy Mwanawasa University Teaching Hospital','https://www.lmuth.gov.zm/']
    }
  };
  function localSource(place,key,text){
    const source=officialLocalSources[place.country_code+':'+fold(place.name)]?.[key];
    return source?[reference(text||source[0],source[0],source[1])]:[];
  }
  function emergencyEntries(country,lang){
    if(!country?.emergency_verified||!url(country.source)) return [];
    const grouped=new Map();
    const labels=copy(lang,'emergency');
    for(const [i,key] of ['general','police','fire','ambulance'].entries()){
      const phone=String(country[key]??'').trim();
      if(!phone) continue;
      if(!grouped.has(phone)) grouped.set(phone,[]);
      grouped.get(phone).push(labels[i]);
    }
    const isUK=country.code==='GB';
    const href=isUK?'https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers':country.source;
    const entries=[...grouped].map(([phone,roles])=>reference(phone+' · '+roles.join(' / '),
      isUK?'GOV.UK':'ALPINE EYE SECURITY',href,isUK?verifiedReferences:country.checked_on,isUK?'documented':null));
    if(isUK&&!grouped.has('112')) entries.push(reference('112 · '+labels[0],'GOV.UK',href));
    return entries;
  }
  async function report(root, values, place, lang) {
    const params = new URLSearchParams({ lat:place.latitude, lon:place.longitude, radius:10 });
    const configured = (await configuration())?.api === '/api/v135';
    const london=londonDestination(place);
    const us=place.country_code==='US';
    const usesWarnings=london||us;
    const requestWeather=configured && values.end>=day() &&
      values.start<=new Date(Date.now()+7*86400000).toISOString().slice(0,10) &&
      Date.parse(values.end)-Date.parse(values.start)<=366*86400000;
    const [official, news, cameras, weather, warnings] = await Promise.allSettled([
      feed('multi-advisories.json'), reportNews(configured), json(root.ss135Bridge.cameraApi + '/cameras?' + params),
      requestWeather ? api('/weather','POST',{lat:place.latitude,lon:place.longitude,start:values.start,end:values.end}) : null,
      document.body.hasAttribute('data-ae-protected-feeds') ? (london ? londonWarnings(lang) : us ? usWarnings(place) : null) : null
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
    const country = root.ss135Bridge.countries.find(c => c.code === code);
    const localNews = localityNews(news.value,place,lang,country,root.ss135Bridge.securityScope);
    const cameraItems = (cameras.value?.webcams || []).slice(0,6).map(camera => {
      const entry = item(camera.title,camera.providerName || 'Windy',camera.urls?.detail,camera.lastUpdatedOn);
      const preview = url(camera.images?.current?.preview || camera.images?.current?.icon);
      if (preview && new URL(preview).hostname === 'imgproxy.windy.com') entry.preview = preview;
      return entry;
    });
    const emergency = emergencyEntries(country,lang);
    const check = root.ss135Bridge.checklist(values).map(text => item(text,'ALPINE EYE SECURITY','',now));
    const weatherDays = (Array.isArray(weather.value?.days) ? weather.value.days : []).filter(day=>
      /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && day.date>=values.start && day.date<=values.end &&
      [day.min,day.max,day.rain].every(Number.isFinite) && day.min<=day.max && day.rain>=0);
    const weatherItems = weatherDays.map(x=>({...item(
      x.date + ' · ' + x.min + '–' + x.max + ' °C · ' + x.rain + ' mm',
      'Open-Meteo','https://open-meteo.com/',weather.value.checked),quality:'provider',asOf:'checked'}));
    const expectedDays=1+Math.round((Date.parse(values.end)-Date.parse(values.start))/86400000);
    const weatherNote=weatherItems.length
      ? (new Set(weatherDays.map(day=>day.date)).size<expectedDays ? 'partial' : undefined)
      : ((!requestWeather&&configured)||Array.isArray(weather.value?.days) ? 'outside' : 'weatherUnavailable');
    if(!weatherItems.length)weatherItems.push(...localSource(place,'forecast',copy(lang,'forecast')));
    if(london && !weatherItems.length) weatherItems.push(reference(copy(lang,'forecast'),'Met Office',
      'https://weather.metoffice.gov.uk/forecast/gcpvj0v07'));
    const warningItems=[...(warnings.value?.items||[]),...localSource(place,'warnings',copy(lang,'warningDirectory'))];
    if(london) warningItems.push(reference(copy(lang,'warningPage'),'Met Office',metOfficeWarnings,
      warnings.value?.checked || verifiedReferences));
    if(us) warningItems.push(reference(copy(lang,'warningDirectory'),'US National Weather Service','https://www.weather.gov/alerts',warnings.value?.checked||verifiedReferences));
    if(!usesWarnings&&!warningItems.length) warningItems.push(reference(copy(lang,'warningDirectory'),'WMO','https://severeweather.wmo.int/'));
    const fares=london?[
      {...reference(copy(lang,'taxi'),'Transport for London','https://content.tfl.gov.uk/taxi-fare-card-2026.pdf','2026-04-25'),asOf:'effective'},
      reference(copy(lang,'uber'),'Uber','https://www.uber.com/global/en/price-estimate/')
     ]:[...localSource(place,'taxi',({
      de:'Amtlichen Taxitarif und Flughafenpauschalen in EUR nachschlagen.',
      en:'Check the official taxi tariffs and airport flat rates in EUR.',
      fr:'Consulter les tarifs officiels et les forfaits aéroport en euros.',
      it:'Consultare le tariffe ufficiali e i forfait aeroportuali in EUR.'
    })[lng(lang)]),reference(copy(lang,'uber'),'Uber','https://www.uber.com/global/en/price-estimate/')];
    const nationalReferences=key=>officialItems.map(entry=>({...entry,text:copy(lang,key),quality:'documented'}));
    const hospitals=london?[
      reference(copy(lang,'nhs'),'NHS',
        'https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/find-urgent-and-emergency-care-services/'),
      reference('St Thomas’ Hospital · A&E · Westminster Bridge Road, London SE1 7EH',
        'Guy’s and St Thomas’ NHS Foundation Trust','https://www.guysandstthomas.nhs.uk/our-services/emergency-department')
    ]:[...localSource(place,'hospitals'),...nationalReferences('medicalAdvice')];
    const culture=culturalReferences(place,lang,root.ss135Bridge.culturalDestinations);
    const sections = [
      ['official',officialItems],['news',localNews],
      ['weather',weatherItems,weatherNote],['warnings',warningItems,warnings.value?.note || (!warningItems.some(entry=>entry.asOf==='published')?'warningsUnavailable':undefined)],
      ['fares',fares],['webcams',cameraItems],['hospitals',hospitals],['emergency',emergency],
      ['culture',culture],['ai',[]],['checklist',check]
    ];
    return { id:crypto.randomUUID(), place, destination:title(place), origin:values.origin, stay:values.stay, preferences:values.preferences,
      start:values.start, end:values.end, created:now, preview:!configured, sections:sections.map(([id,items,note]) => ({id,items,note})) };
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
        root.nextElementSibling.scrollIntoView({block:'start'});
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
