// main.ts — Midnight Clockmaker Atlas (36 scenes, 432 differences, 6 modes).
// Copies game/ and screenshots/ into /output and writes /output/dossier.json
// via the platform's buildDossier, so the scorer reproduces the same dossier.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
// buildDossier returns the dossier bytes themselves; write them verbatim so
// the scorer reproduces dossier.json byte for byte.
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json written to ${out} (${dossier.length} bytes)`);
