import { records, passages } from '../src/house/records.js';
import { positions } from '../src/house/thesis.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
for (const [key, record] of Object.entries(records)) {
  const [date, s] = record;
  const path =
    (s.startsWith('#')
      ? 'docs/drafts/v1-archive/' + s.slice(1)
      : s.startsWith('@')
        ? 'content/writing/' + s.slice(1)
        : 'fieldwork/' + s) + '.md';
  const text = readFileSync(path, 'utf8').replaceAll('*', '');
  assert.ok(text.includes(passages[key]), key);
  assert.ok(records[record[8]], key);
  if (s.startsWith('#') || s.startsWith('@')) assert.ok(text.includes('date: ' + date), key);
  else if (date !== 'Round 001') assert.equal(new Date(date).toISOString().slice(0, 10), date);
}
for (const version of positions) {
  assert.equal(version.lines.length, version.readings.length);
  for (const key of version.readings) assert.ok(records[key], key);
}
console.log(Object.keys(records).length, 'records verified');
