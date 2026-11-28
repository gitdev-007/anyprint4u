import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://anyprint4ufrontend.vercel.app',
  output: 'static',
  integrations: [react(), tailwind({ applyBaseStyles: false })],
  vite: {
    envPrefix: ['VITE_', 'PUBLIC_'],
  },
});
