import { useState } from 'react';
import { connections, edition, readings, type Reading } from './readings';
import './now.css';

// Earlier previews offered a local notebook. Never migrate, overwrite or publish its contents.
function previousNotes() {
  const entries: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith('toni.margin.')) continue;
      try {
        const note = JSON.parse(localStorage.getItem(key) || 'null');
        if (typeof note?.text === 'string')
          entries.push([note.when, note.id, note.stage, note.text].join('\n'));
      } catch {
        continue;
      }
    }
  } catch {
    /* Storage can be disabled. */
  }
  return entries.sort().reverse();
}
function Legacy() {
  const [notes] = useState(previousNotes);
  if (!notes.length) return null;
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([notes.join('\n\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'toni-margins.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <details className="legacy">
      <summary>Earlier preview · {notes.length} local notes</summary>
      <button onClick={download}>Download notes ↓</button>
      {notes.map((text, i) => (
        <pre key={i}>{text}</pre>
      ))}
    </details>
  );
}
export function Thread({ id }: { id: string }) {
  const r = readings.find((x) => x.id === connections[id]);
  return r ? (
    <a className="thread" href={'/now?leaf=' + r.id}>
      <span>Across the map</span>
      {r.title} ↗
    </a>
  ) : null;
}

// A printer's flourish joining each pair of questions. No numeric scale.
function Binding({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 220 92" aria-hidden="true" className="binding">
      {Array.from({ length: 36 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 36;
        const d = Array.from({ length: 81 }, (_, j) => {
          const t = j / 80;
          const y =
            Math.sin(t * Math.PI) *
            (Math.sin(t * Math.PI * (2 + index * 0.52) + angle) * 21 +
              Math.sin(t * Math.PI * 2 + index) * 17);
          return (j ? 'L' : 'M') + (4 + t * 212).toFixed(1) + ' ' + (46 + y).toFixed(1);
        }).join('');
        return <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth=".55" />;
      })}
      <circle cx="4" cy="46" r="2.5" fill="currentColor" />
      <circle cx="216" cy="46" r="2.5" fill="currentColor" />
    </svg>
  );
}
function Overview() {
  return (
    <div className="atlas">
      <div className="folio">
        <small>Map　 /　 {edition}</small>
        <a href="/#research/chronology">Chronology ↗</a>
      </div>
      <div className="preamble">
        <h1>
          Where we <i>stand.</i>
        </h1>
        <p>
          We began by asking how much one mind could hold. We tried to build a theory from that limit.{' '}
          <a href="/now?revision">We gave up the theory.</a> Here are six questions that changed along
          the way.
        </p>
      </div>
      <div className="headrow">
        <small>Starting question</small>
        <small>Question today</small>
      </div>
      {readings.map((r, i) => (
        <a className="crossing" href={'/now?leaf=' + r.id} key={r.id}>
          <span>
            <small>
              0{i + 1}　 /　 {r.topic}
            </small>
            {r.before}
          </span>
          <Binding index={i} />
          <span>{r.title}</span>
          <b aria-hidden="true">↗</b>
        </a>
      ))}
      <div className="mapnote">
        <p>
          These pairings are a reading of selected work. The inquiry continues in conversations, books,
          experiments and ordinary life. A gap here says little about what we were learning.
        </p>
        <a href="/#thesis">Read the provisional thesis →</a>
      </div>
      <Legacy />
    </div>
  );
}
function Spread({ r }: { r: Reading }) {
  const n = readings.indexOf(r);
  const next = readings[(n + 1) % readings.length]!;
  return (
    <div className="spread">
      <div className="folio">
        <a href="/now">← Map　 /　 {edition}</a>
        <small>
          0{n + 1}　 /　 {r.topic}
        </small>
      </div>
      <div className="pairing">
        <div>
          <small>Starting question</small>
          <p>{r.before}</p>
          <Binding index={n} />
          <h1>{r.title}</h1>
          <p className="abstract">{r.summary}</p>
        </div>
        <article>
          <small>Read together　 /　 Editorial selection</small>
          {r.stops.map(([label, title, body, href]) => (
            <section key={title}>
              <small>{label}</small>
              <h2>
                <a href={href}>{title} ↗</a>
              </h2>
              <p>{body}</p>
            </section>
          ))}
          <div className="unsettled">
            <small>Still open</small>
            <p>{r.question}</p>
          </div>
          <a href={'/now?leaf=' + next.id}>Next　 /　 {next.topic} →</a>
        </article>
      </div>
    </div>
  );
}
export function Now() {
  const id = new URLSearchParams(location.search).get('leaf');
  const r = readings.find((x) => x.id === id);
  return r ? <Spread r={r} /> : <Overview />;
}
