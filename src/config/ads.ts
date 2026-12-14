/**
 * Centralized Ad Network Configuration (Adsterra, Monetag, PropPushMe).
 * Set `enabled: true` and paste your exact ad code / script URL when ready.
 * Slots use fixed min-height wrappers to prevent Cumulative Layout Shift (CLS) for SEO.
 */
export const ADS_CONFIG = {
  // Global head/body scripts (e.g., PropPushMe push tag, Monetag multi-tag, Adsterra Social Bar)
  globalScripts: {
    adsterraSocialBar: {
      enabled: false,
      scriptSrc: '', // e.g. "//pl12345678.highperformanceformat.com/..."
    },
    monetagTag: {
      enabled: false,
      scriptSrc: '', // e.g. "https://alwingulla.com/88/tag.min.js"
      zoneId: '',
    },
    propPushMe: {
      enabled: false,
      scriptSrc: '', // Paste your PropPushMe script URL
    },
  },

  // In-page display slots (safe for SEO & Core Web Vitals)
  slots: {
    headerLeaderboard: {
      enabled: false,
      label: 'Sponsored',
      minHeight: '90px',
      // Paste raw HTML/script snippet from Adsterra 728x90 or Monetag banner
      html: '',
    },
    inArticleNative: {
      enabled: false,
      label: 'Recommended',
      minHeight: '250px',
      html: '',
    },
    sidebarSquare: {
      enabled: false,
      label: 'Advertisement',
      minHeight: '250px',
      html: '',
    },
    footerBanner: {
      enabled: false,
      label: 'Sponsored',
      minHeight: '90px',
      html: '',
    },
  },
} as const;

export type AdSlotKey = keyof typeof ADS_CONFIG.slots;
