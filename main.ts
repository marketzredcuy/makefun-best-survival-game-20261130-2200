// GULLROCK — hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and
// writes /output/dossier.json, the summary the judge reads, using
// the vendored make.fun library. The game itself is plain static
// files (game/index.html + ES modules, no build step, no network),
// so the hand-in is a straight copy plus the dossier. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DossierError, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

if (!existsSync(join(here, 'game', 'index.html'))) {
  fail('game/index.html is missing — the playable game must live under game/.');
}
const shotNames = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  fail(`screenshots/ holds ${shotNames.length} images — this entry needs 3 or 4.`);
}
for (const name of shotNames) {
  const size = statSync(join(here, 'screenshots', name)).size;
  if (size > caps.screenshots.max_bytes) fail(`screenshots/${name} is ${size} bytes (max ${caps.screenshots.max_bytes}).`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const indexSize = statSync(join(out, 'game', 'index.html')).size;
  const notes = [
    `game/index.html is ${indexSize} bytes (max ${INDEX_HTML_MAX_BYTES})`,
    `screenshots/ holds ${shotNames.length} files (max ${DOSSIER_MAX_IMAGES})`,
    `game/ paths are capped at ${GAME_PATH_MAX_BYTES} bytes each`,
  ];
  fail(`no dossier.json written: ${err.message}\n  checks to look at:\n  - ${notes.join('\n  - ')}`);
}

console.log(`GULLROCK handed in: ${shotNames.length} screenshots, dossier written to ${join(out, 'dossier.json')}`);
