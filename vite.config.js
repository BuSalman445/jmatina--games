// vite.config.js
// Run: npm i -D vite @vitejs/plugin-react
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/jmatina--games/',
  plugins: [react()],
});
