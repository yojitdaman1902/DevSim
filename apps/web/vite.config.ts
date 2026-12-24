import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The first versions with light-dark(). Older targets make the build rewrite it
    // to follow only the system, which breaks the manual theme switch.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
  server: {
    // The browser only ever talks to this origin, so cookies need no CORS setup.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
