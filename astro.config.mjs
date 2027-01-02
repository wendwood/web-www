import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://wendwoodpool.com',
  trailingSlash: 'always',
  // External stylesheets only, so the CSP in public/_headers needs no 'unsafe-inline'.
  build: { inlineStylesheets: 'never' },
  // Same for scripts: Vite would otherwise inline small ones, which the CSP blocks.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: (page) => !page.endsWith('/404/') })],
});
