import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Replace SITE_URL with your actual Cloudflare Pages / custom domain
const SITE_URL = process.env.SITE_URL || 'https://world360hub.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin') && !page.includes('/stats'),
      changefreq: 'daily',
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  build: {
    format: 'file',
    inlineStylesheets: 'auto',
  },
});
