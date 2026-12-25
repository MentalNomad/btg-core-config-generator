import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Deployed to GitHub Pages under /btg-core-config-generator/
export default defineConfig({
  base: '/btg-core-config-generator/',
  plugins: [
    react()
  ],
  // This project keeps JSX inside .js files (Create React App convention).
  // Vite's default .js loader rejects JSX, and its default esbuild filter
  // excludes .js via `exclude || /\.js$/`, so clear the exclude list and
  // treat source .js as JSX.
  esbuild: {
    include: /src\/.*\.jsx?$/,
    exclude: [],
    loader: 'jsx'
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' }
    }
  },
  build: {
    // Preserve the BTG Pages output directory.
    outDir: 'build'
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 30000,
    setupFiles: './src/setupTests.js'
  }
});
