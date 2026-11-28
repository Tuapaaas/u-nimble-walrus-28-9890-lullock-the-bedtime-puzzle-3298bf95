// Lullock — take the three staged screenshots of the game in a real
// browser. Starts the local static server, asks headless Chromium for one
// screenshot per entry in shots.json, then stops the server.
//
//   node shots.mjs [--port 8099]
//
// Chromium writes PNGs next to the shots; convert them to JPEG afterwards
// (the gate wants at most 256 KiB per shot).
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const CHROME =
  '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';

const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8099 : Number(args[portIndex + 1]) || 8099;

const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const shotsDir = join(here, 'screenshots');

function waitForServer(url, tries = 40) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      fetch(url)
        .then((res) => (res.ok ? resolve(true) : retry(left)))
        .catch(() => retry(left));
    };
    const retry = (left) => {
      if (left <= 0) return reject(new Error(`server did not answer at ${url}`));
      setTimeout(() => attempt(left - 1), 250);
    };
    attempt(tries);
  });
}

function runChrome(url, outPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      // This Chromium's window is 87 px taller than its viewport, so a
      // 1280x887 window gives the game a 1280x800 viewport; the shots are
      // cropped to the viewport afterwards (see convert-shots.py).
      '--window-size=1280,887',
      '--virtual-time-budget=4000',
      `--screenshot=${outPath}`,
      url,
    ], { stdio: 'pipe' });
    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0 && existsSync(outPath)) resolve(outPath);
      else reject(new Error(`chromium exited ${code} for ${url}: ${stderr.slice(0, 400)}`));
    });
  });
}

const server = spawn('node', ['serve.ts', '--port', String(port)], {
  cwd: here,
  stdio: 'pipe',
});
server.stdout.on('data', (d) => process.stdout.write(`server: ${d}`));
server.stderr.on('data', (d) => process.stderr.write(`server: ${d}`));

try {
  await waitForServer(`http://127.0.0.1:${port}/index.html`);
  for (const shot of shots) {
    const pngName = shot.name.replace(/\.jpg$/i, '.png');
    const pngPath = join(shotsDir, pngName);
    const url = `http://127.0.0.1:${port}/index.html${shot.query}`;
    await runChrome(url, pngPath);
    console.log(`shot ${shot.name}: ${url} -> ${pngPath}`);
  }
} finally {
  server.kill();
}
console.log('all shots taken');
