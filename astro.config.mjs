// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL: production origin (canonical URLs, sitemap, OG). SITE_PREVIEW: anything but "false"
// keeps the whole site out of search engines (noindex + robots Disallow) until launch.
const site = process.env.SITE_URL ?? 'http://localhost:4321';

export default defineConfig({
  site,
  output: 'static', // fully static; the order endpoint is a Cloudflare Pages Function in /functions
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(brand|bestellen\/danke|social|beispiele\/|impressum|datenschutz|agb)/.test(page),
    }),
  ],
  // 'class' lets parent-scoped styles reach child components via the passed class prop
  scopedStyleStrategy: 'class',
  devToolbar: { enabled: false },
});
