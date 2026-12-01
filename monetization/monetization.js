(() => {
  'use strict';

  const surfaces = ['home', 'travel', 'liveview'];
  const formats = ['banner', 'sponsor', 'affiliate'];
  const copy = {
    de: {
      banner: 'Anzeige', sponsor: 'Anzeige · Premium-Sponsor', affiliate: 'Anzeige · Affiliate-Link',
      commission: 'SMART SECURITY kann bei einem Kauf eine Provision erhalten.',
      visit: 'Angebot öffnen', partner: 'Werbepartner werden',
      offer: 'Wir bieten dezente Banner, Premium-Sponsorings und Affiliate-Kooperationen rund um Reise und Sicherheit.',
      request: 'Sende uns deinen Firmennamen, deine Website und das gewünschte Paket, die Laufzeit und den Zielmarkt.',
      contact: 'Per E-Mail anfragen', unavailable: 'Der Kontakt für Werbeanfragen wird noch eingerichtet.'
    },
    en: {
      banner: 'Advertisement', sponsor: 'Advertisement · Premium sponsor', affiliate: 'Advertisement · Affiliate link',
      commission: 'SMART SECURITY may earn a commission on purchases.',
      visit: 'View offer', partner: 'Become an advertising partner',
      offer: 'We offer discreet banners, premium sponsorships and affiliate partnerships for travel and safety.',
      request: 'Send us your company name, website, preferred package, billing term and target market.',
      contact: 'Enquire by email', unavailable: 'The advertising enquiry address is being set up.'
    },
    fr: {
      banner: 'Publicité', sponsor: 'Publicité · Sponsor premium', affiliate: 'Publicité · Lien affilié',
      commission: 'SMART SECURITY peut recevoir une commission sur les achats.',
      visit: 'Voir l’offre', partner: 'Devenir partenaire publicitaire',
      offer: 'Nous proposons des bannières discrètes, des parrainages premium et des partenariats affiliés liés au voyage et à la sécurité.',
      request: 'Indiquez le nom de votre entreprise, son site web ainsi que l’offre, la durée et le marché souhaités.',
      contact: 'Nous écrire', unavailable: 'L’adresse de contact publicitaire est en cours de configuration.'
    },
    it: {
      banner: 'Pubblicità', sponsor: 'Pubblicità · Sponsor premium', affiliate: 'Pubblicità · Link di affiliazione',
      commission: 'SMART SECURITY può ricevere una commissione sugli acquisti.',
      visit: 'Apri l’offerta', partner: 'Diventa partner pubblicitario',
      offer: 'Offriamo banner discreti, sponsorizzazioni premium e collaborazioni di affiliazione per viaggi e sicurezza.',
      request: 'Inviaci il nome della tua azienda, il sito web il pacchetto, la durata e il mercato desiderati.',
      contact: 'Contattaci via e-mail', unavailable: 'L’indirizzo per le richieste pubblicitarie è in configurazione.'
    }
  };

  const currencies = ['CHF', 'EUR', 'USD'];
  const terms = ['monthly', 'yearly'];
  const packages = [
    { id: 'bronze', surfaces: ['travel'], format: 'banner', scopes: ['regional'] },
    { id: 'silver', surfaces: ['travel'], format: 'sponsor', scopes: ['regional', 'national'] },
    { id: 'gold', surfaces: ['home', 'travel'], format: 'sponsor', scopes: ['national', 'international'] },
    { id: 'premium', surfaces, format: 'sponsor', scopes: ['regional', 'national', 'international'] }
  ];
  const scopesBySurface = { home: ['international'], travel: ['regional', 'national', 'international'], liveview: ['international'] };
  const partnerCopy = {
    de: {
      packages: 'Sponsoring-Pakete', inventory: 'Werbeflächen im Überblick', currency: 'Währung',
      monthly: 'Monatlich', yearly: 'Jährlich', quote: 'Auf Anfrage',
      availability: 'Platzierungen sind vorbehaltlich Verfügbarkeit und Freigabe buchbar.',
      geography: 'Regionale und nationale Kampagnen richten sich nach dem in der Reiselage gewählten Reiseziel.',
      tier: { bronze: 'Bronze', silver: 'Silber', gold: 'Gold', premium: 'Premium' },
      scope: { regional: 'Regional', national: 'National', international: 'International' },
      surface: { home: 'Startseite', travel: 'Reiselage', liveview: 'LIVE VIEW' },
      format: { banner: 'Banner', sponsor: 'Sponsor-Platzierung', affiliate: 'Affiliate-Angebot' }
    },
    en: {
      packages: 'Sponsorship packages', inventory: 'Advertising placements', currency: 'Currency',
      monthly: 'Monthly', yearly: 'Annual', quote: 'On request',
      availability: 'Placements can be booked subject to availability and approval.',
      geography: 'Regional and national campaigns match the destination selected in the travel briefing.',
      tier: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', premium: 'Premium' },
      scope: { regional: 'Regional', national: 'National', international: 'International' },
      surface: { home: 'Home', travel: 'Travel briefing', liveview: 'LIVE VIEW' },
      format: { banner: 'Banner', sponsor: 'Sponsor placement', affiliate: 'Affiliate offer' }
    },
    fr: {
      packages: 'Offres de parrainage', inventory: 'Espaces publicitaires', currency: 'Devise',
      monthly: 'Mensuel', yearly: 'Annuel', quote: 'Sur demande',
      availability: 'Les espaces peuvent être réservés sous réserve de disponibilité et d’approbation.',
      geography: 'Les campagnes régionales et nationales correspondent à la destination choisie dans les conseils aux voyageurs.',
      tier: { bronze: 'Bronze', silver: 'Argent', gold: 'Or', premium: 'Premium' },
      scope: { regional: 'Régional', national: 'National', international: 'International' },
      surface: { home: 'Accueil', travel: 'Conseils aux voyageurs', liveview: 'LIVE VIEW' },
      format: { banner: 'Bannière', sponsor: 'Espace sponsorisé', affiliate: 'Offre d’affiliation' }
    },
    it: {
      packages: 'Pacchetti di sponsorizzazione', inventory: 'Spazi pubblicitari', currency: 'Valuta',
      monthly: 'Mensile', yearly: 'Annuale', quote: 'Su richiesta',
      availability: 'Gli spazi sono prenotabili previa verifica di disponibilità e approvazione.',
      geography: 'Le campagne regionali e nazionali corrispondono alla destinazione scelta nella sezione viaggi.',
      tier: { bronze: 'Bronzo', silver: 'Argento', gold: 'Oro', premium: 'Premium' },
      scope: { regional: 'Regionale', national: 'Nazionale', international: 'Internazionale' },
      surface: { home: 'Home', travel: 'Informazioni di viaggio', liveview: 'LIVE VIEW' },
      format: { banner: 'Banner', sponsor: 'Spazio sponsorizzato', affiliate: 'Offerta di affiliazione' }
    }
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function languageCopy(language) {
    const locale = language.toLowerCase().split('-')[0];
    const supported = Object.hasOwn(copy, locale) ? locale : 'en';
    return { language: supported, labels: copy[supported] };
  }

  function regionKey(value) {
    return typeof value === 'string' ? value.normalize('NFC').trim().toLowerCase() : '';
  }

  function matchesScope(scope, context) {
    if (scope === undefined) return true; // Existing campaigns are international.
    if (scope?.type === 'international') return true;
    if (!context || !/^[A-Z]{2}$/.test(scope?.country) || scope.country !== context.country) return false;
    if (scope.type === 'national') return true;
    const region = regionKey(context.region);
    return scope.type === 'regional' && Boolean(region) &&
      Array.isArray(scope.regions) && scope.regions.some(value => regionKey(value) === region);
  }

  const counts = new Map();
  let observer;
  const pending = new Map();
  const statisticsEnabled = config => config?.enabled === true && config.statistics?.enabled === true;

  function watchPlacement(card, link, campaign, surface, format, config) {
    if (!statisticsEnabled(config) || typeof campaign.id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(campaign.id)) return;
    const key = JSON.stringify([campaign.id, surface, format]);
    function increment(metric) {
      if (!card.isConnected || !statisticsEnabled(config)) return;
      const record = counts.get(key) || { campaignId: campaign.id, surface, format, impressions: 0, clicks: 0 };
      record[metric]++;
      counts.set(key, record);
    }

    link.addEventListener('click', event => {
      if (event.isTrusted) increment('clicks');
    });
    link.addEventListener('auxclick', event => {
      if (event.isTrusted && event.button === 1) increment('clicks');
    });

    if (counts.get(key)?.impressions || typeof IntersectionObserver !== 'function') return;
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || document.hidden) continue;
        pending.get(entry.target)?.();
        pending.delete(entry.target);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.5 });
    pending.set(card, () => increment('impressions'));
    observer.observe(card);
  }

  document.addEventListener('visibilitychange', () => {
    if (!observer || document.hidden) return;
    for (const card of pending.keys()) {
      observer.unobserve(card);
      observer.observe(card);
    }
  });

  window.ssMonetizationStatistics = () => statisticsEnabled(window.SMART_SECURITY_MONETIZATION_CONFIG)
    ? Array.from(counts.values(), record => ({ ...record }))
    : [];

  function campaignFor(campaigns, surface, format, language, context) {
    for (const campaign of campaigns) {
      if (campaign?.approved !== true || campaign.surface !== surface || campaign.format !== format) continue;
      if (!matchesScope(campaign.scope, context)) continue;
      const translations = campaign.translations;
      if (!translations) continue;
      const locale = language.toLowerCase();
      const contentLocales = [locale, locale.split('-')[0], 'en', 'de'];
      const contentLocale = contentLocales.find(key =>
        Object.hasOwn(translations, key) &&
        typeof translations[key]?.title === 'string' && translations[key].title.trim() &&
        typeof translations[key]?.description === 'string' && translations[key].description.trim());
      if (!contentLocale || typeof campaign.url !== 'string') continue;

      let url;
      try {
        url = new URL(campaign.url);
      } catch {
        continue;
      }
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      return { id: campaign.id, url, content: translations[contentLocale], contentLocale };
    }
    return null;
  }

  function appendAds(screen, config, surface, language, context) {
    if (!surfaces.includes(surface) || config?.enabled !== true || !Array.isArray(config.campaigns)) return;
    const { language: labelLanguage, labels } = languageCopy(language);
    const group = element('div', 'ss-monetization');
    for (const format of formats) {
      if (config.placements?.[surface]?.[format] !== true) continue;
      const campaign = campaignFor(config.campaigns, surface, format, language, context);
      if (!campaign) continue;

      const card = element('aside', 'ss-monetization-card');
      card.dataset.adFormat = format;
      card.lang = labelLanguage;
      card.setAttribute('aria-label', labels[format]);
      const description = element('div', 'ss-monetization-description');
      description.lang = campaign.contentLocale;
      description.append(element('strong', '', campaign.content.title), element('p', '', campaign.content.description));
      const link = element('a', 'ss-monetization-link', labels.visit + ' ↗');
      link.href = campaign.url.href;
      link.target = '_blank';
      link.rel = 'sponsored noopener noreferrer';
      link.referrerPolicy = 'no-referrer';
      link.setAttribute('aria-label', labels.visit + ' · ' + campaign.content.title);
      card.append(element('small', 'ss-monetization-label', labels[format]), description, link);
      if (format === 'affiliate') card.append(element('p', 'ss-monetization-disclosure', labels.commission));
      group.append(card);
      watchPlacement(card, link, campaign, surface, format, config);
    }
    if (!group.childElementCount) return;
    screen.append(group);
    return true;
  }

  function placementText(surface, scopes, labels) {
    return labels.surface[surface] + ' · ' + scopes.map(scope => labels.scope[scope]).join(' / ');
  }

  function appendOffers(section, config, language) {
    const labels = partnerCopy[language];
    const picker = element('label', 'ss-partner-currency');
    picker.append(element('span', '', labels.currency));
    const select = element('select');
    for (const currency of currencies) {
      const option = element('option', '', currency);
      option.value = currency;
      select.append(option);
    }
    picker.append(select);
    const grid = element('div', 'ss-partner-packages');
    const prices = [];
    for (const offer of packages) {
      const card = element('article', 'ss-partner-package');
      card.dataset.package = offer.id;
      card.append(element('h4', '', labels.tier[offer.id]), element('p', '', labels.format[offer.format]));
      const placements = element('ul');
      for (const surface of offer.surfaces) {
        const scopes = offer.scopes.filter(scope => scopesBySurface[surface].includes(scope));
        placements.append(element('li', '', placementText(surface, scopes, labels)));
      }
      const rates = element('dl', 'ss-partner-rates');
      for (const term of terms) {
        const value = element('dd');
        rates.append(element('dt', '', labels[term]), value);
        prices.push({ packageId: offer.id, term, value });
      }
      card.append(placements, rates);
      grid.append(card);
    }

    function updatePrices() {
      const currency = select.value;
      const formatter = new Intl.NumberFormat(language, {
        style: 'currency', currency, currencyDisplay: 'code'
      });
      for (const { packageId, term, value } of prices) {
        const price = config?.prices?.[packageId]?.[currency]?.[term];
        value.textContent = Number.isFinite(price) && price >= 0 ? formatter.format(price) : labels.quote;
      }
    }
    select.addEventListener('change', updatePrices);
    updatePrices();

    const inventory = element('ul', 'ss-partner-inventory');
    for (const surface of surfaces) {
      const row = element('li');
      row.append(element('strong', '', placementText(surface, scopesBySurface[surface], labels)),
        element('p', '', formats.map(format => labels.format[format]).join(' · ')));
      inventory.append(row);
    }
    section.append(element('h3', '', labels.packages), picker, grid, element('h3', '', labels.inventory),
      element('p', '', labels.availability), inventory, element('p', '', labels.geography));
  }

  function appendPartnerSection(screen, config, language) {
    const { language: labelLanguage, labels } = languageCopy(language);
    const section = element('details', 'ss-monetization-partner');
    section.lang = labelLanguage;
    section.append(element('summary', '', labels.partner), element('p', '', labels.offer));
    appendOffers(section, config, labelLanguage);
    const email = config?.partnerEmail;
    if (typeof email === 'string' && /^[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) {
      const link = element('a', 'ss-monetization-link', labels.contact);
      link.href = 'mailto:' + email + '?subject=' + encodeURIComponent(labels.partner);
      section.append(element('p', '', labels.request), link);
    } else {
      section.append(element('p', '', labels.unavailable));
    }
    screen.append(section);
    return true;
  }

  window.ssRenderMonetization = (screen, surface, hasTopic, language, context) => {
    observer?.disconnect();
    pending.clear();
    if (hasTopic) return;
    const config = window.SMART_SECURITY_MONETIZATION_CONFIG;
    if (surface === 'more') return appendPartnerSection(screen, config, language);
    return appendAds(screen, config, surface, language, surface === 'travel' ? context : undefined);
  };
})();
