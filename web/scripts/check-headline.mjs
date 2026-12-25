// Build-time run of the home page's headline check, with the frontend's own code.
//
//   node web/scripts/check-headline.mjs <data dir>
//
// Loads src/data/headline.ts and src/components/PayByTraining.tsx through Vite's module
// runner (the same TypeScript the site ships, not a copy) and calls
// verifyHeadline(meta, listing, payByTraining(listing)), exactly as the analysis page and the
// home page's pay story do. It reads meta.json and occupations.json from <data dir>:
// build_data.py passes its temp directory, so what is checked is the files about to be
// published, before they are swapped in.
//
// Exit 0: every figure in meta.headline matches. Exit 1: a mismatch (checkHeadline's lines,
// frontend value first, meta.headline second) or the check could not run; build_data.py then
// writes nothing. The render-time check in the pages stays: it covers data replaced after the
// build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = process.argv[2];
if (!dataDir) {
  console.error('usage: node web/scripts/check-headline.mjs <data dir>');
  process.exit(1);
}

const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
const meta = read('meta.json');
const listing = read('occupations.json');

// configFile: false so the site's vite.config.ts (dev-server and copy-to-dist plugins) is not
// involved; only the TypeScript/JSX transform is needed to load these modules.
const config = { configFile: false, root: webDir, logLevel: 'error' };
const { module: headline } = await runnerImport(path.join(webDir, 'src/data/headline.ts'), config);
const { module: training } = await runnerImport(path.join(webDir, 'src/components/PayByTraining.tsx'), config);

if (typeof headline.verifyHeadline !== 'function' || typeof training.payByTraining !== 'function') {
  console.error('check-headline: verifyHeadline or payByTraining not found in the frontend source');
  process.exit(1);
}

const t = training.payByTraining(listing);
const check = headline.verifyHeadline(meta, listing, t);
// checkHeadline has already console.error'd the differing values
const bad = [...check.pay, ...check.training];
if (bad.length) {
  console.error(`check-headline: ${bad.length} figure(s) in meta.headline differ from the frontend's: ${bad.join('; ')}`);
  process.exit(1);
}
const h = meta.headline;
console.log(
  `check-headline: meta.headline matches the frontend (pay n ${h.pay.n}, median ${h.pay.median}, ` +
    `p05 ${h.pay.p05}, p95 ${h.pay.p95}, in range ${h.pay.in_p05_p95}; training n ${h.pay_training_rho.n}, rho ${h.pay_training_rho.rho})`
);
