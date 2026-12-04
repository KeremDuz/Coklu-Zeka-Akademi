// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Canlı alan adı belli olunca SITE_URL ortam değişkeniyle verin (ör. https://cokluzekaakademi.com)
const site = process.env.SITE_URL || 'https://cokluzekaakademi.pages.dev';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    sitemap({ filter: (page) => !page.includes('/yonetim') }),
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      // `npm run dev` sırasında /api isteklerini `wrangler dev` (8787) worker'ına yollar
      proxy: { '/api': 'http://127.0.0.1:8787' },
    },
  },
});
