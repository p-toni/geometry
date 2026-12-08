#!/usr/bin/env node
/**
 * Renders the home's diffraction still from the model itself (src/cosmic/diffraction.ts),
 * at the approved art's size, so the first paint and the no-WebGL fallback are the same
 * computed pattern the live canvas draws. Rerun after any change to the model or its look.
 * Run: pnpm dev, then node scripts/renderDiffractionStill.mjs
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src/cosmic/art/diffraction-computed.webp');
const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const env = { ...process.env, AGENT_BROWSER_SESSION: `diffraction-still-${process.pid}` };
const ab = (cmd) =>
  execSync(`agent-browser ${cmd}`, { encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 }).trim();

const PAINT = `(async () => {
  const mod = await import('/src/cosmic/diffraction.ts');
  const c = document.createElement('canvas');
  c.width = 911; c.height = 876;
  await mod.createDiffraction(c).paint();
  return c.toDataURL('image/webp', 0.92);
})()`;

try {
  ab(`open ${BASE}/thesis`);
  ab('wait 1500');
  const url = JSON.parse(ab(`eval --json "${PAINT.replace(/"/g, '\\"').replace(/\n/g, ' ')}"`)).data.result;
  if (!url?.startsWith('data:image/webp;base64,')) throw new Error(`no webp came back: ${String(url).slice(0, 80)}`);
  writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`wrote ${out}`);
} finally {
  execSync('agent-browser close', { stdio: 'ignore', env });
}
