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
      request: 'Sende uns deinen Firmennamen, deine Website und das gewünschte Format.',
      contact: 'Per E-Mail anfragen', unavailable: 'Der Kontakt für Werbeanfragen wird noch eingerichtet.'
    },
    en: {
      banner: 'Advertisement', sponsor: 'Advertisement · Premium sponsor', affiliate: 'Advertisement · Affiliate link',
      commission: 'SMART SECURITY may earn a commission on purchases.',
      visit: 'View offer', partner: 'Become an advertising partner',
      offer: 'We offer discreet banners, premium sponsorships and affiliate partnerships for travel and safety.',
      request: 'Send us your company name, website and preferred format.',
      contact: 'Enquire by email', unavailable: 'The advertising enquiry address is being set up.'
    },
    fr: {
      banner: 'Publicité', sponsor: 'Publicité · Sponsor premium', affiliate: 'Publicité · Lien affilié',
      commission: 'SMART SECURITY peut recevoir une commission sur les achats.',
      visit: 'Voir l’offre', partner: 'Devenir partenaire publicitaire',
      offer: 'Nous proposons des bannières discrètes, des parrainages premium et des partenariats affiliés liés au voyage et à la sécurité.',
      request: 'Indiquez le nom de votre entreprise, son site web et le format souhaité.',
      contact: 'Nous écrire', unavailable: 'L’adresse de contact publicitaire est en cours de configuration.'
    },
    it: {
      banner: 'Pubblicità', sponsor: 'Pubblicità · Sponsor premium', affiliate: 'Pubblicità · Link di affiliazione',
      commission: 'SMART SECURITY può ricevere una commissione sugli acquisti.',
      visit: 'Apri l’offerta', partner: 'Diventa partner pubblicitario',
      offer: 'Offriamo banner discreti, sponsorizzazioni premium e collaborazioni di affiliazione per viaggi e sicurezza.',
      request: 'Inviaci il nome della tua azienda, il sito web e il formato desiderato.',
      contact: 'Contattaci via e-mail', unavailable: 'L’indirizzo per le richieste pubblicitarie è in configurazione.'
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

  function campaignFor(campaigns, surface, format, language) {
    for (const campaign of campaigns) {
      if (campaign?.approved !== true || campaign.surface !== surface || campaign.format !== format) continue;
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
      return { url, content: translations[contentLocale], contentLocale };
    }
    return null;
  }

  function appendAds(screen, config, surface, language) {
    if (!surfaces.includes(surface) || config?.enabled !== true || !Array.isArray(config.campaigns)) return;
    const { language: labelLanguage, labels } = languageCopy(language);
    const group = element('div', 'ss-monetization');
    for (const format of formats) {
      if (config.placements?.[surface]?.[format] !== true) continue;
      const campaign = campaignFor(config.campaigns, surface, format, language);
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
    }
    if (!group.childElementCount) return;
    screen.append(group);
    return true;
  }

  function appendPartnerSection(screen, config, language) {
    const { language: labelLanguage, labels } = languageCopy(language);
    const section = element('details', 'ss-monetization-partner');
    section.lang = labelLanguage;
    section.append(element('summary', '', labels.partner), element('p', '', labels.offer));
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

  window.ssRenderMonetization = (screen, surface, hasTopic, language) => {
    if (hasTopic) return;
    const config = window.SMART_SECURITY_MONETIZATION_CONFIG;
    if (surface === 'more') return appendPartnerSection(screen, config, language);
    return appendAds(screen, config, surface, language);
  };
})();
