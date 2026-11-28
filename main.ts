// Sembel Deals — hand-in program for black-friday-deal-finder-01.
// Node 22, standard library only. It takes this repository's app/ (the static deal
// finder) and screenshots/ (renders of it in a browser) and hands them in: it copies
// both into /output and writes /output/dossier.json with the vendored make.fun
// library, which is the summary the judge reads — screenshots, first-load bytes,
// and the site's source. Leave vendor/makefun-frontend.ts untouched: the scorer
// rebuilds the dossier with its own copy and the two must match byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice and must write the same bytes both times, so it copies
// plain files and nothing else: no timestamps, no random names, no network. The
// dossier is built from the copied files, never from the repository, so what the
// scorer re-checks is exactly what was handed in.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site itself, then the screenshots of it running.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: the dossier text is capped at 160 KiB, at most
// 4 screenshots of at most 256 KiB each, and app/ holds at most 993 files and
// directories totalling at most 16 MiB. buildDossier refuses anything past them.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
