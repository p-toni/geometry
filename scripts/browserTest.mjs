#!/usr/bin/env node
/**
 * UI smoke test via agent-browser CLI, against the inquiry and the reader.
 * Run: pnpm dev, then pnpm test:browser
 */
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.browser-test');
mkdirSync(outDir, { recursive: true });

const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const results = [];

/**
 * Own session per run. `agent-browser errors --clear` is a no-op — it prints the
 * buffer and leaves it — so a shared session carries every error any other
 * browsing left behind, and the two error assertions below fail on somebody
 * else's stack traces. A fresh session is the only way to start empty.
 */
const SESSION = `geometry-e2e-${process.pid}`;
const abEnv = { ...process.env, AGENT_BROWSER_SESSION: SESSION };

function ab(cmd) {
  try {
    return execSync(`agent-browser ${cmd}`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      env: abEnv,
    }).trim();
  } catch (e) {
    const msg = e.stderr?.trim() || e.stdout?.trim() || e.message;
    throw new Error(`agent-browser ${cmd}\n${msg}`);
  }
}

// Runs on the failure path too, so a throw mid-suite cannot leak the session.
process.on('exit', () => {
  try {
    execSync('agent-browser close', { stdio: 'ignore', env: abEnv });
  } catch {
    // Already gone, or never opened.
  }
});

/** Uncaught page errors as readable text — plain `errors` prints each as a bare ✗. */
const pageErrors = () =>
  JSON.parse(ab('errors --json'))
    .data.errors.map((e) => e.text?.trim())
    .filter(Boolean);

const pageText = () => (JSON.parse(ab('snapshot --json')).data.snapshot || '').toLowerCase();
const shot = (file) => ab(`screenshot ${join(outDir, file)}`);
const evaljs = (js) => ab(`eval "${js.replace(/"/g, '\\"')}"`).replace(/^"|"$/g, '');

/** Hard navigation — agent-browser open can no-op on SPA history. */
const goto = (path) => {
  ab(`eval "window.location.assign('${BASE}${path}')"`);
  ab('wait 1200');
};

function pass(name, detail = '') {
  results.push({ name, ok: true, detail });
  console.log(`✓ ${name}${detail ? ` — ${detail}` : ''}`);
}

function fail(name, detail = '') {
  results.push({ name, ok: false, detail });
  console.log(`✗ ${name}${detail ? ` — ${detail}` : ''}`);
}

function assert(name, cond, detail = '') {
  if (cond) pass(name, detail);
  else fail(name, detail);
}

ab(`open ${BASE}/`);
ab('wait 1500');
assert('Purpose', pageText().includes('discovering'));
evaljs("document.querySelector('nav button:last-child').click()");
ab('wait 1200');
ab("wait --fn \"document.getElementById('archive').style.opacity === '1'\"");
assert(
  'Research',
  evaljs("document.getElementById('archive').innerText.toLowerCase().includes('what changed')") ===
    'true',
);
evaljs("document.querySelector('#modes button:nth-child(2)').click()");
assert(
  'Forecast',
  evaljs("document.getElementById('result').innerText.includes('identical odds')") === 'true',
);
evaljs("document.querySelector('[data-read=close]').click()");
assert('Withdrawal', pageText().includes('subtracting commitments'));
shot('inquiry.png');
for (const [path, match] of [
  ['/index', 'encounters'],
  ['/work', 'specter'],
  ['/play/fold', 'canvas source'],
  ['/encounters/jupiter', 'overlay'],
  ['/writing/weak-geometry', 'the cut'],
  ['/read/the-container', 'container'],
  ['/who', 'toni pereira'],
]) {
  goto(path);
  assert(path, pageText().includes(match));
}
assert('page errors', pageErrors().length === 0, pageErrors().join(' | '));
if (results.some((r) => !r.ok)) process.exitCode = 1;
