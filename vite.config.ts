import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages: https://nueob.github.io/trip/
export default defineConfig({
  base: '/trip/',
  plugins: [react()],
  test: {
    environment: 'node',
  },
});
