/* Production defaults. Change only after explicit approval. */
window.SMART_SECURITY_MONETIZATION_CONFIG = {
  enabled: false,
  placements: {
    home: { banner: false, sponsor: false, affiliate: false },
    travel: { banner: false, sponsor: false, affiliate: false },
    liveview: { banner: false, sponsor: false, affiliate: false }
  },
  campaigns: [],
  partnerEmail: '',
  // Major currency units. Use null for an unpublished price.
  prices: {
    bronze: { CHF: { monthly: null, yearly: null }, EUR: { monthly: null, yearly: null }, USD: { monthly: null, yearly: null } },
    silver: { CHF: { monthly: null, yearly: null }, EUR: { monthly: null, yearly: null }, USD: { monthly: null, yearly: null } },
    gold: { CHF: { monthly: null, yearly: null }, EUR: { monthly: null, yearly: null }, USD: { monthly: null, yearly: null } },
    premium: { CHF: { monthly: null, yearly: null }, EUR: { monthly: null, yearly: null }, USD: { monthly: null, yearly: null } }
  },
  statistics: { enabled: false }
};
