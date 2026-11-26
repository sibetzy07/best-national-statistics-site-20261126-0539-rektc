// StatNusa — make.fun entry program (Node 22+, standard library only).
//
// What it does: copies this repository's app/ (the static site) and
// screenshots/ (real renders of that site) into the output directory and
// writes output/dossier.json with the vendored make.fun library, so the
// scorer can judge the entry from its own files.
//
// Before copying anything it validates the entry against the bounty's own
// limits and fails fast with a plain error message when something is wrong:
//   - screenshots/ must hold 3 or 4 files, each a JPEG/PNG of at most 256 KiB
//   - app/ must hold at most 993 files and at most 16 MiB in total
//   - app/index.html must exist (the site's entry point)
//
// The output is deterministic: the same input files always produce the same
// dossier.json, because buildDossier hashes file contents in a fixed order.
//
// Run it from this directory with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// (Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_SCREENSHOTS = 4;
const MIN_SCREENSHOTS = 3;
const MAX_SHOT_BYTES = 256 * 1024;
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16 * 1024 * 1024;

function fail(message) {
  throw new Error('statnusa entry: ' + message);
}

function walkFiles(dir, base) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = base ? base + '/' + entry.name : entry.name;
    if (entry.isDirectory()) found.push(...walkFiles(full, rel));
    else if (entry.isFile()) found.push({ full, rel, bytes: statSync(full).size });
  }
  return found;
}

function validateScreenshots(dir) {
  if (!existsSync(dir)) fail('screenshots/ is missing — add 3 or 4 real renders of the site first.');
  const shots = readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => ({ name: e.name, bytes: statSync(join(dir, e.name)).size }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  if (shots.length < MIN_SCREENSHOTS) {
    fail('only ' + shots.length + ' screenshot(s) in screenshots/ — at least ' + MIN_SCREENSHOTS + ' are required.');
  }
  if (shots.length > MAX_SCREENSHOTS) {
    fail(shots.length + ' screenshots in screenshots/ — at most ' + MAX_SCREENSHOTS + ' are allowed.');
  }
  for (const shot of shots) {
    const ext = extname(shot.name).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
      fail('screenshot ' + shot.name + ' is not a JPEG or PNG file.');
    }
    if (shot.bytes > MAX_SHOT_BYTES) {
      fail('screenshot ' + shot.name + ' is ' + shot.bytes + ' bytes — over the 256 KiB limit.');
    }
    if (shot.bytes === 0) fail('screenshot ' + shot.name + ' is empty.');
  }
  return shots;
}

function validateApp(dir) {
  if (!existsSync(join(dir, 'index.html'))) {
    fail('app/index.html is missing — the site needs an entry page.');
  }
  const files = walkFiles(dir, '');
  if (files.length > MAX_APP_FILES) {
    fail('app/ holds ' + files.length + ' files — at most ' + MAX_APP_FILES + ' are allowed.');
  }
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  if (total > MAX_APP_BYTES) {
    fail('app/ totals ' + total + ' bytes — over the 16 MiB limit.');
  }
  return { files: files.length, bytes: total };
}

const shots = validateScreenshots(join(here, 'screenshots'));
const appInfo = validateApp(join(here, 'app'));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SHOT_BYTES },
    app_max_files: MAX_APP_FILES,
    app_max_bytes: MAX_APP_BYTES,
  }),
);

console.log(
  'statnusa entry built: app/ (' + appInfo.files + ' files, ' + appInfo.bytes +
  ' bytes) + ' + shots.length + ' screenshot(s) -> ' + out,
);
