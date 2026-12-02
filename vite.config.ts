import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { archivePages } from './scripts/static-pages.ts';

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), archivePages()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'motion', test: /node_modules[\\/](?:framer-motion|motion-dom|motion-utils)[\\/]/ },
            { name: 'archive-data', test: /[\\/]src[\\/]data[\\/](?:characters|stands|supporting-entries)\./ },
          ],
        },
      },
    },
  },
});
