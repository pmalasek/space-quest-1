import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';

function episodeRoutesPlugin(): Plugin {
  let outDir = path.resolve(process.cwd(), 'dist');

  const rewriteEpisodeUrl = (url?: string): string | undefined => {
    if (!url) return url;
    const clean = url.split('?')[0].replace(/\/+$/, '');
    if (clean === '/sq1' || clean === '/sq2' || clean === '/sq3') {
      return '/index.html';
    }
    return url;
  };

  return {
    name: 'space-quest-episode-routes',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewriteEpisodeUrl(req.url);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewriteEpisodeUrl(req.url);
        next();
      });
    },
    closeBundle() {
      const indexHtml = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtml)) return;
      for (const ep of ['sq1', 'sq2', 'sq3']) {
        const epDir = path.join(outDir, ep);
        fs.mkdirSync(epDir, { recursive: true });
        fs.copyFileSync(indexHtml, path.join(epDir, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [episodeRoutesPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
