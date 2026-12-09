import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Connect, Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Each encounter is a static page at `public/encounters/<slug>/index.html`. Cloudflare Pages
 * serves a folder's index for `/encounters/<slug>/`; Vite's dev and preview servers hand that
 * URL to the app instead. This gives them the host's behaviour, so dev matches production.
 */
function folderIndexes(): Plugin {
  const serveIndex =
    (dir: string): Connect.NextHandleFunction =>
    (req, _res, next) => {
      const path = req.url?.split('?')[0] ?? '';
      if (path.endsWith('/') && path !== '/' && existsSync(resolve(dir, `.${path}index.html`))) {
        req.url = `${path}index.html${req.url?.slice(path.length) ?? ''}`;
      }
      next();
    };
  return {
    name: 'folder-indexes',
    configureServer: (server) => {
      server.middlewares.use(serveIndex(resolve(__dirname, 'public')));
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(serveIndex(resolve(__dirname, 'dist')));
    },
  };
}

export default defineConfig({
  plugins: [react(), folderIndexes()],
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  // Keep 5173 so the Chrome html-in-canvas origin-trial token for
  // http://localhost:5173 matches (see index.html).
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'scripts/**/*.{test,spec}.ts',
    ],
  },
});