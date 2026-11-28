// Lullock — the hand-in program (Node 22, standard library only).
//
// The game lives in game/ as plain static files: game/index.html opens in a
// desktop browser with no install and no network. This program copies game/
// and screenshots/ beside it into the output directory and writes
// dossier.json there, using the vendored make.fun dossier library. The
// grader runs it with /output as the target; outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Where this program lives, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
}

// The dossier house's own caps for a game entry: the text budget the judge
// reads, the screenshot limits, and the game tree's size limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Lullock handed in: dossier.json written to ${outDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written — ${err.message}`);
  console.error(listProblems(outDir));
  process.exitCode = 1;
}

// A short, plain list of what looks wrong with the hand-in, for the local
// run where the builder can still read it. buildDossier already refuses
// with the first problem it meets; this just names the others beside it.
function listProblems(dir: string): string {
  const problems: string[] = [];

  const gameDir = join(dir, 'game');
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml)) {
    problems.push('game/index.html is missing');
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
    return problems.join('\n');
  }
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length < 3) problems.push(`screenshots/ holds ${shots.length} images, needs 3 or 4`);
  if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, at most 4`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const stat = lstatSync(path);
    if (!stat.isFile()) {
      problems.push(`screenshots/${name} is not a plain file`);
      continue;
    }
    if (stat.size > 262144) {
      problems.push(`screenshots/${name} is ${stat.size} bytes, over the 256 KiB cap`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems.length > 0 ? problems.join('\n') : 'no further problems found locally';
}
