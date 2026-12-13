import { mountMark } from '../house/mark';
import { TSUBUYAKI_SOURCE, LANTERNS_SOURCE, FOLD_SOURCE } from '../essaySystem/sketchSources';
import { Revision } from './Revision';
import { readings } from './readings';
import { Now, Thread } from './Now';
import { Perspective } from './Perspective';
import { createElement, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { pool, type PoolNode } from '../pool';
import { nodePath } from '../lib/legacyRoutes';
import { HOME_INTRO, SOCIAL, homeWork, homeWriting, homePlay } from '../home/data';
import { loadVendorScript } from '../home/loadVendors';
import { NodePlate, WorkPlate } from '../home/plates';
import { encounters } from './catalogue';
import { Encounter } from './Science';

const index = [
  ['/', 'Purpose', 'Why we explore'],
  ['/#thesis', 'Thesis', 'What we think today'],
  ['/#research', 'Research', 'What changed our understanding?'],
  ['/now', 'Map', 'Six questions across the archive'],
  ['/essays', 'Essays', 'Five arguments, told through cases'],
  ['/encounters', 'Encounters', 'Three ways of seeing'],
  ['/work', 'Work', 'Projects and their constraints'],
  ['/play', 'Play', 'Pictures made of rules'],
  ['/who', 'Toni Pereira', 'About the author'],
  ['/hi', 'Contact', 'Email, GitHub and X'],
];
export function Bar() {
  return (
    <div className="mast">
      <a href="/"><span className="tonimark" aria-hidden="true" ref={mountMark} /><span className="toniwordmark">toni.ltd</span></a>
      <nav>
        <a href="/now">Map</a>
        <a href="/#research">Research</a>
        <a href="/index">Index ↗</a>
      </nav>
    </div>
  );
}
function Rows({ items, select }: { items: string[][]; select?: (i: number) => void }) {
  return (
    <div className="rows">
      {items.map(([url, title, desc], i) => (
        <a
          href={url}
          key={url}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') select?.(i);
          }}
          onFocus={() => select?.(i)}
        >
          {' '}
          {url.startsWith('/read/') && pool.nodes[url.slice(6)]?.cluster === 'writing' ? (
            <NodePlate id={url.slice(6)} />
          ) : (
            <small>{String(i + 1).padStart(2, '0')}</small>
          )}
          <span>
            {title}
            <em>{desc}</em>
          </span>
          ↗
        </a>
      ))}
    </div>
  );
}
const programs: Record<string,string> = {
  tsubuyaki: TSUBUYAKI_SOURCE,
  lanterns: LANTERNS_SOURCE,
  fold: FOLD_SOURCE,
};
function Sketch({ id }: { id: string }) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const [paused, set] = useState(reduced);
  const [error, fail] = useState(false);
  useEffect(() => {
    void loadVendorScript('/vendor/' + id + '.js').catch(() => fail(true));
  }, [id]);
  return (
    <div className="sketch">
      {error ? (
        <p>The canvas could not load. The source is available below.</p>
      ) : (
        createElement(id + '-field', {
          role: 'img',
          'aria-label': pool.nodes[id]?.excerpt[0],
          ground: '#06070b',
          ink: '#ffe3c6',
          accent: '#fa8844',
          ...(paused ? { paused: '' } : {}),
        })
      )}
      <div>
        {!error && !reduced && <button onClick={() => set(!paused)}>{paused ? 'Play' : 'Pause'}</button>}
        　<a href={'/vendor/' + id + '.js'}>Canvas source ↗</a>
      </div>
      <pre><code>{programs[id]}</code></pre>
    </div>
  );
}
function inline(text: string) {
  return text.split(/(\[\[.*?\]\]|\*\*.*?\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith('[[')) {
      const [title, id] = part.slice(2, -2).split('|');
      return id && pool.nodes[id] ? (
        <a key={i} href={nodePath(pool.nodes[id])}>
          {title}
        </a>
      ) : (
        title
      );
    }
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*')) return <i key={i}>{part.slice(1, -1)}</i>;
    return part;
  });
}
function Document({ node: n }: { node: PoolNode }) {
  const related = n.links.flatMap(([key, rel]) => {
    const r = pool.nodes[key];
    return r && (r.cluster !== 'play' || r.kind === 'sketch') ? [[nodePath(r), r.title, rel]] : [];
  });
  const work = n.cluster === 'work';
  return (
    <>
      <div className="opening">
        <div>
          <a className="label" href={work ? '/work' : n.cluster === 'play' ? '/play' : '/index'}>
            ← {work ? 'Work' : n.cluster === 'play' ? 'Play' : 'Index'}　 /　{n.space || n.kind}
          </a>
          {work && <WorkPlate id={n.id} />}
          <h1>{n.id === 'about' ? 'Toni Pereira' : n.title}</h1>
          <p className="intro">
            {n.id === 'about' ? HOME_INTRO : work ? n.why || n.excerpt[0] : n.excerpt[0]}
          </p>
          {work && <small>Recorded status　 /　 {n.date}</small>}
          {n.href && <a href={n.href}>Visit ↗</a>}
        </div>
        {n.kind === 'sketch' ? (
          <Sketch id={n.id} />
        ) : work ? (
          <dl>
            {[
              ['Question', n.problem === n.why ? undefined : n.problem],
              ['Principle', n.principle],
              ['Approach', n.solution],
              ['Outcome', n.value],
            ].map(
              ([k, v]) =>
                v && (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ),
            )}
          </dl>
        ) : null}
      </div>
      <article>
        {n.body.map((b, i) =>
          b.t === 'h' ? (
            <h2 key={i}>{b.x}</h2>
          ) : b.t === 'thesis' ? (
            <blockquote key={i}>{inline(b.x)}</blockquote>
          ) : 'x' in b && typeof b.x === 'string' ? (
            <p key={i}>{inline(b.x)}</p>
          ) : null,
        )}
        <Thread id={n.id} />
        {n.proof && <a href={n.proof}>Project source ↗</a>}
        {n.id === 'about' && <a href="/hi">Contact Toni →</a>}
        {related.length > 0 && (
          <>
            <h2>In this work</h2>
            <Rows items={related} />
          </>
        )}
      </article>
    </>
  );
}
const collections: Record<string, [string, string[][]]> = {
  index: ['Index', index],
  essays: [
    'Essays',
    homeWriting().map((n) => ['/read/' + n.id, n.title, n.dek + '　·　' + n.readLabel]),
  ],
  work: ['Work', homeWork().map((n) => ['/work/' + n.id, n.title, n.why || n.dek])],
  play: ['Play', homePlay().map((n) => ['/play/' + n.id, n.title, n.dek])],
  encounters: ['Encounters', encounters],
  hi: [
    'Get in touch',
    [
      [SOCIAL.email, 'hi@toni.ltd', 'Email'],
      [SOCIAL.github, 'p-toni', 'GitHub'],
      [SOCIAL.x, 'ape_toni', 'X'],
    ],
  ],
};
export function Library() {
  const { pathname } = useLocation();
  const [selected, select] = useState(0);
  const [room = '', id, extra] = pathname.split('/').filter(Boolean);
  const key = room === 'who' && !id ? 'about' : id || '';
  const n = Object.hasOwn(pool.nodes, key) ? pool.nodes[key] : undefined;
  const node = !extra && n && (room === n.cluster || room === 'who' || room === 'read') ? n : null;
  const collection = !id && Object.hasOwn(collections, room) ? collections[room] : null;
  const study = room === 'encounters' && !extra && encounters.find((r) => r[0] === '/encounters/' + id);
  const now = room === 'now' && !id;
  const revision = now && new URLSearchParams(location.search).has('revision');
  const title = revision
    ? 'What we gave up'
    : now
      ? readings.find((r) => r.id === new URLSearchParams(location.search).get('leaf'))?.title ||
        'Where we stand'
      : node?.title || collection?.[0] || (study && study[1]) || 'Page not found';
  useEffect(() => {
    document.title = title + ' · toni.ltd';
  }, [title]);
  return (
    <div className="house">
      <Bar />
      <main>
        {revision ? (
          <Revision />
        ) : now ? (
          <Now />
        ) : study ? (
          <Encounter id={id!} />
        ) : node ? (
          <Document node={node} />
        ) : collection ? (
          <div className="catalogue">
            <div>
              <small>toni.ltd　 /　 {collection[1].length} entries</small>
              <h1>{title}</h1>
              {['index', 'work', 'play', 'encounters'].includes(room) && (
                <Perspective
                  key={room === 'encounters' ? selected : room}
                  kind={room === 'encounters' ? ['jupiter', 'crab', 'diffraction'][selected]! : room}
                  value={room === 'encounters' ? [3, 100, 18][selected]! : selected}
                  caption={
                    String(selected + 1).padStart(2, '0') + '　 /　 ' + collection[1][selected]?.[1]
                  }
                />
              )}
              {['index', 'work', 'play', 'encounters'].includes(room) && (
                <div className="browse">
                  <button
                    aria-label="Previous item"
                    onClick={() => select((selected + collection[1].length - 1) % collection[1].length)}
                  >
                    ←
                  </button>
                  <a href={collection[1][selected]?.[0]}>Open {collection[1][selected]?.[1]} ↗</a>
                  <button
                    aria-label="Next item"
                    onClick={() => select((selected + 1) % collection[1].length)}
                  >
                    →
                  </button>
                </div>
              )}
              {room === 'essays' && <a href="/#research">Explore the history behind the essays →</a>}
              {room === 'encounters' && (
                <a href="/encounters/diffraction?pair">Two objects, one trace? →</a>
              )}
              {room === 'play' && <a href="/encounters">Open scientific encounters →</a>}
            </div>
            <Rows items={collection[1]} select={select} />
          </div>
        ) : (
          <>
            <h1>Page not found</h1>
            <a href="/index">Return to the index →</a>
          </>
        )}
      </main>
      <footer>
        <a href="/#thesis">Current thesis</a>
        <a href="/essays">Essays</a>
        <a href="/work">Work</a>
        <a href="/play">Play</a>
        <a href="/hi">Contact</a>
      </footer>
    </div>
  );
}
