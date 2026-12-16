// The Midnight Clockmaker — make.fun entry point (Node 22).
// Copies the playable game and its screenshots into the output directory and
// writes the dossier the judge reads. Idempotent: re-running produces the
// same output tree and the same dossier bytes.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });

// Replace (never merge) so stale files from an earlier run cannot linger.
for (const name of ['game', 'screenshots']) {
  const dest = join(outputDir, name);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(here, name), dest, { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`midnight-clockmaker: game + screenshots -> ${outputDir}, dossier ${dossier.length} bytes`);
