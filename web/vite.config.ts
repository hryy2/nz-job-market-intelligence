import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// The site's only data input is build/data/ at the repo root, written by
// `python3 -I etl/build_data.py`, and committed (a clean clone, as the deploy
// platform uses, has it). It is served from there in dev and copied into
// dist/data/ at build time, never copied into web/.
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
    ],
  };
});
