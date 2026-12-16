import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// The site's only data input is build/data/ at the repo root, written by
// `python3 -I etl/build_data.py`. It is gitignored (Tahatū content), so it is
// served from there in dev and copied into dist/data/ at build time, never
// copied into web/.
const DATA_DIR = path.resolve(__dirname, '..', 'build', 'data');

function buildData(): Plugin {
  const missing = () =>
    new Error(`${DATA_DIR} not found. Run: python3 -I etl/build_data.py (from the repo root)`);
  return {
    name: 'serve-build-data',
    configureServer(server) {
      if (!fs.existsSync(path.join(DATA_DIR, 'meta.json'))) throw missing();
      server.middlewares.use('/data', (req, res) => {
        const rel = decodeURIComponent((req.url ?? '').split('?')[0]);
        const file = path.resolve(DATA_DIR, '.' + rel);
        if (!file.startsWith(DATA_DIR + path.sep) || !file.endsWith('.json') || !fs.existsSync(file)) {
          res.statusCode = 404;
          res.end('not found');
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        // Read and close at once: build_data.py swaps build/data by rename, which
        // fails on Windows while a file in it is held open.
        res.end(fs.readFileSync(file));
      });
    },
    closeBundle() {
      if (!fs.existsSync(path.join(DATA_DIR, 'meta.json'))) throw missing();
      const out = path.resolve(__dirname, 'dist', 'data');
      fs.rmSync(out, {recursive: true, force: true});
      fs.cpSync(DATA_DIR, out, {recursive: true});
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      buildData(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
