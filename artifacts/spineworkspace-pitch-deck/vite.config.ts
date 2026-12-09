import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

import { sdmVitePlugin } from './src/.sdm/sdmVitePlugin';

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    'PORT environment variable is required but was not provided.',
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    'BASE_PATH environment variable is required but was not provided.',
  );
}

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    runtimeErrorOverlay(),
    tailwindcss(),
    sdmVitePlugin(),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) => {
            const plugin = m.devBanner();
            const normalizedBase = basePath.endsWith('/')
              ? basePath
              : `${basePath}/`;
            const bannerPath =
              '/@replit/vite-plugin-dev-banner/banner-script.js';
            const prefixedBannerPath = `${normalizedBase}@replit/vite-plugin-dev-banner/banner-script.js`;
            const origConfigureServer = plugin.configureServer;
            const origTransformIndexHtml = plugin.transformIndexHtml;
            return {
              ...plugin,
              configureServer(server) {
                server.middlewares.use((req, _res, next) => {
                  if (req.url === prefixedBannerPath) {
                    req.url = bannerPath;
                  }
                  next();
                });
                if (typeof origConfigureServer === 'function') {
                  return origConfigureServer.call(this, server);
                }
              },
              transformIndexHtml(html, context) {
                if (typeof origTransformIndexHtml !== 'function') return html;
                const result = origTransformIndexHtml.call(this, html, context);
                if (Array.isArray(result)) {
                  return result.map((tag) =>
                    tag.tag === 'script' && tag.attrs?.src === bannerPath
                      ? {
                          ...tag,
                          attrs: { ...tag.attrs, src: prefixedBannerPath },
                        }
                      : tag,
                  );
                }
                return result;
              },
            };
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
