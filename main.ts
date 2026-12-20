// Storm Courier — Skyport Rescue (make.fun "Make the best flight game").
// The game itself is the static site under game/ (one self-contained index.html,
// canvas 2D, no network requests). This program hands it in: it copies game/ and
// screenshots/ next to this file into the output directory and writes
// dossier.json, the summary the judge reads, using the vendored make.fun library.
//
// Play it locally:  node serve.ts   then open http://localhost:8080
// Build the dossier outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Storm Courier dossier written to', join(out, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) console.error('dossier refused:', err.message);
  else throw err;
  process.exitCode = 1;
}
