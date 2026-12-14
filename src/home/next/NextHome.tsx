import { Binding } from './explore/Binding';
import { readings } from './explore/readings';
import { IndexField } from './IndexField';
import {
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Link, Navigate, useLocation, useMatch } from 'react-router-dom';
import {
  HOME_NOW,
  HOME_NOW_UPDATED,
  SOCIAL,
  homePlay,
  homeWork,
  homeWriting,
} from '../data';
import { roomFromPathname, roomPath, type RoomDoor } from '../../lib/legacyRoutes';
import { ParticleField } from './ParticleField';
import particleMark from './particle-mark.svg';
import particleMarkLight from './particle-mark-light.svg';
import { NodePlate } from '../plates';
import { useSweepNav } from '../sweepNav';
import './next.css';

const Studio = lazy(() => import('./Studio'));
const Explore = lazy(() => import('./explore/Explore'));

type Door = {
  key: RoomDoor;
  /** Full argument sentence. */
  full: string;
  /** Condensed line. */
  line: string;
  /** Maximum compression — one word. */
  word: string;
  label: string;
};

const DOORS: Door[] = [
  { key: 'purpose', full: 'A bounded learner cannot carry the whole world. It discovers structure.', line: 'Discovers structure.', word: 'Structure', label: 'Purpose' },
  { key: 'essays', full: 'Compression allows it to carry more.', line: 'Carries more.', word: 'Compression', label: 'Essays' },
  { key: 'work', full: 'Representation allows it to see differently.', line: 'Sees differently.', word: 'Representation', label: 'Work' },
  { key: 'play', full: 'Construction allows it to reach further.', line: 'Reaches further.', word: 'Construction', label: 'Play' },
  { key: 'now', full: 'Contact with reality transforms both its understanding and its instruments.', line: 'Changes through contact.', word: 'Contact', label: 'Now' },
  { key: 'hello', full: 'What it understands changes what it can discover next.', line: 'Discovers what comes next.', word: 'Discovery', label: 'Contact' },
];

type Register = 'full' | 'line' | 'word';

const REGISTER_ORDER: Register[] = ['full', 'line', 'word'];

function doorText(door: Door, register: Register) {
  if (register !== 'full') return door[register];
  if (door.key === 'hello') return <em>{door.full}</em>;
  if (door.key === 'purpose') return <>A bounded learner cannot carry the whole world.<br />It discovers <em>structure.</em></>;
  if (door.key === 'now') return door.full;
  return <><em>{door.word}</em>{door.full.slice(door.word.length)}</>;
}

function Thesis() {
  const [register, setRegister] = useState<Register>('full');
  return (
    <section id="thesis" className="nx-chapter nx-chapter--thesis" aria-labelledby="thesis-title"
      data-level={REGISTER_ORDER.indexOf(register)}>
      <div className="nx-thesis__head">
        <h2 id="thesis-title" className="nx-kicker">Provisional thesis</h2>
        <div className="nx-dial" role="group" aria-label="Argument compression">
          {REGISTER_ORDER.map((mode,i) => (
            <button type="button" key={mode} aria-pressed={register === mode}
              onClick={() => setRegister(mode)}>{['Full','Lines','Words'][i]}</button>
          ))}
        </div>
      </div>
      <div className="nx-orbits" aria-hidden="true" />
      <nav className="nx-thesis" aria-label="Thesis — six doors">
        {DOORS.map((door,i) => (
          <Link key={door.key} className="nx-line" data-claim={i} to={roomPath(door.key)}>
            <span className="nx-line__text" key={register}>{doorText(door,register)}</span>
            <span className="nx-line__label">{door.label} <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </nav>
      <div className="nx-trails">
        <details>
          <summary>What supports this?</summary>
          {[
            ['Capacity','finite'], ['Structure','joint'], ['Compression','states'],
            ['Representation','space'], ['Construction','tool'], ['Contact','cause'], ['Discovery','dream'],
          ].map(([topic,id]) => <Link key={id} to={'/research/'+id}>{topic} →</Link>)}
        </details>
        <Link to="/thesis/revisions">What have we changed our minds about? ↗</Link>
      </div>
      <Link replace={false} className="nx-chapter-link" to="/research">Explore research ↓</Link>
    </section>
  );
}

/* —— panels —— */

function EssaysPanel() {
  const sweepTo = useSweepNav();
  const essays = homeWriting();
  const [featured, ...rest] = essays;
  if (!featured) return null;

  return (
    <div className="nxp nxp--essays">
      <a
        href={`/read/${featured.id}`}
        className="nxp-featured"
        onClick={sweepTo(`/read/${featured.id}`)}
      >
        <div className="nxp-featured__plate">
          <NodePlate id={featured.id} />
        </div>
        <div className="nxp-featured__body">
          <span className="nx-kicker">latest · {featured.year} · {featured.readLabel}</span>
          <h3 className="nxp-featured__title">{featured.title}</h3>
          {featured.dek ? <p>{featured.dek}</p> : null}
          <span className="nxp-featured__cta">read →</span>
        </div>
      </a>
      <ul className="nxp-list">
        {rest.map((e) => (
          <li key={e.id}>
            <a href={`/read/${e.id}`} onClick={sweepTo(`/read/${e.id}`)}>
              <span className="nxp-list__title">{e.title}</span>
              <span className="nxp-list__dek">{e.dek}</span>
              <span className="nxp-list__meta">{e.year}</span>
              <span className="nxp-list__plate">
                <NodePlate id={e.id} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PurposeStatement() {
  return <>We understand not simply to know, but to become capable of discovering <em>what we cannot yet imagine.</em></>;
}

function ResearchChapter() {
  const records = [
    ['2026-09-13', 'We withdrew the unified theory', 'The first round left us with a set of tools for asking sharper questions.', 'close'],
    ['2026-09-18', 'What improved while the model stayed still?', 'Dream-RSI showed how a controller could improve while its base model stayed fixed.', 'dream'],
    ['2026-09-29', 'Which changes leave the object intact?', 'Yamazaki’s theory-space examples made us specify what a change of description must preserve.', 'space'],
  ] as const;

  return (
    <section id="research" className="nx-chapter nx-chapter--research" aria-labelledby="research-title">
      <h2 id="research-title">Research</h2>
      <p>What changed our understanding?</p>
      <ol className="nx-research-entries">
        {records.map(([date, title, summary, path]) => (
          <li key={date}>
            <time dateTime={date}>{date}</time>
            <Link to={`/research/${path}`}>{title}</Link>
            <p>{summary}</p>
          </li>
        ))}
      </ol>
      <div className="nx-trails">
        <Link to="/research/archive">Browse all research →</Link>
        <Link to="/research/states">Try the four states →</Link>
        <Link to="/encounters">Encounters →</Link>
        <Link to="/now">In progress →</Link>
      </div>
      <Link replace={false} className="nx-chapter-link" to="/map">Explore the map ↓</Link>
    </section>
  );
}

function MapChapter() {
  return (
    <section id="map" className="nx-chapter nx-chapter--archive" aria-labelledby="map-title">
      <h2 id="map-title">Map</h2>
      <p>Six questions and how they changed.</p>
      <div className="nx-cross nx-kicker"><span>Starting question</span><span/><span>Question today</span></div>
      {readings.map((r,i) => (
        <Link className="nx-cross" key={r.id} to={'/map/'+r.id}>
          <span><small className="nx-kicker">0{i+1}　{r.topic}</small>{r.before}</span>
          <Binding id={r.id} />
          <span>{r.title}&nbsp;↗</span>
        </Link>
      ))}
      <Link className="nx-chapter-link" to="/index">Open the index ↓</Link>
    </section>
  );
}

const directory = [
  ['/purpose','Purpose','Why we explore'],
  ['/thesis','Thesis','What we think today'],
  ['/research','Research','What changed our understanding'],
  ['/map','Map','Six questions across the archive'],
  ['/research/archive','Archive','Search the research chronology'],
  ['/thesis/revisions','Revisions','What we gave up and why'],
  ['/essays','Essays','Arguments told through cases'],
  ['/encounters','Encounters','Three ways of seeing'],
  ['/work','Work','Projects and their constraints'],
  ['/play','Play','Pictures made of rules'],
  ['/now','Now','What’s in progress'],
  ['/hi','Contact','Email, GitHub and X'],
] as const;

function IndexChapter() {
  const [row, setRow] = useState(0);
  const highlight = (target: EventTarget) => {
    if (!(target instanceof Element)) return;
    const link = target.closest('a');
    const nav = link?.closest('nav');
    if (nav && link) setRow(Array.from(nav.querySelectorAll('a')).indexOf(link));
  };
  return (
    <section id="index" className="nx-chapter nx-chapter--archive" aria-labelledby="index-title">
      <h2 id="index-title">Index</h2>
      <IndexField row={row} rows={directory.length} />
      <nav onPointerOver={e => highlight(e.target)} onFocus={e => highlight(e.target)} className="nx-index" aria-label="Site index">
        <ul>
          {directory.map(([path,title,desc]) => (
            <li key={path}><Link replace={false} to={path}>{title}<small>{desc}</small></Link></li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

function NowPanel() {
  return (
    <div className="nxp nxp--now">
      <p className="nxp-now__text">{HOME_NOW}</p>
      <span className="nx-kicker">{HOME_NOW_UPDATED}</span>
    </div>
  );
}

function HelloPanel() {
  return (
    <div className="nxp nxp--hello">
      <a href={SOCIAL.email} className="nxp-hello__cta">
        hi@toni.ltd
        <span className="nxp-hello__sub">one small collaboration this quarter — say what you'd want built</span>
      </a>
      <div className="nxp-hello__links">
        <a href={SOCIAL.x} target="_blank" rel="noreferrer">x / ape_toni</a>
        <a href={SOCIAL.github} target="_blank" rel="noreferrer">github / p-toni</a>
        <a href={SOCIAL.rss}>RSS</a>
      </div>
    </div>
  );
}

const PANELS: Record<Exclude<RoomDoor, 'purpose' | 'work' | 'play'>, () => ReactNode> = {
  essays: EssaysPanel,
  now: NowPanel,
  hello: HelloPanel,
};

/* —— page —— */

export function NextHome() {
  const sweepTo = useSweepNav();
  const { pathname, hash, key, state } = useLocation();
  const showJourney = /^\/(purpose|thesis|research|map|index)?\/?$/.test(pathname);
  const detail = /^\/(?:map\/|research\/|thesis\/revisions|encounters)/.test(pathname);
  const chapterKey = showJourney ? key : null;
  const navRef = useRef<HTMLElement>(null);
  const [paused, pause] = useState(() => {
    try { return localStorage.getItem('nx-paused') === 'yes'; } catch { return false; }
  });
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-paused', paused);
    window.dispatchEvent(new Event('motionchange'));
    return () => document.documentElement.removeAttribute('data-paused');
  }, [paused]);
  const skyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sky = skyRef.current;
    if (!sky) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const reset = () => {
      sky.style.removeProperty('--sky-x');
      sky.style.removeProperty('--sky-y');
    };
    const move = (event: PointerEvent) => {
      if (paused || reducedMotion.matches || event.pointerType === 'touch') return;
      sky.style.setProperty('--sky-x', `${(event.clientX / innerWidth - .5) * 14}px`);
      sky.style.setProperty('--sky-y', `${(event.clientY / innerHeight - .5) * 10}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    reset();
    reducedMotion.addEventListener('change', reset);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      reducedMotion.removeEventListener('change', reset);
    };
  }, [paused]);
  const workMatch = useMatch('/work/:id');
  const workId = workMatch?.params.id;
  const workItem = workId ? homeWork().find((w) => w.id === workId) : undefined;
  const playMatch = useMatch('/play/:id');
  const playId = playMatch?.params.id;
  const playItem = playId ? homePlay().find((p) => p.id === playId) : undefined;
  const active = roomFromPathname(pathname);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    // A browser set to block site data throws on access, not on read. Reaching for the
    // remembered theme must never be the reason the page fails to render.
    try {
      const saved = window.localStorage.getItem('nx-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      /* blocked storage — fall through to the system preference */
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const door = DOORS.find(item => item.key === active);
  const studio = active === 'work' || active === 'play';
  const item = workItem ?? playItem;
  const Panel = active === 'purpose' || active === 'work' || active === 'play' ? null : PANELS[active];

  useEffect(() => {
    document.documentElement.classList.toggle('nx-dark', theme === 'dark');
    return () => document.documentElement.classList.remove('nx-dark');
  }, [theme]);

  useLayoutEffect(() => {
    const indicate = (id: string) => {
      navRef.current?.querySelectorAll('a').forEach(link => {
        if (link.pathname === '/' + id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    };
    if (!showJourney) {
      indicate(pathname.split('/')[1]);
      window.scrollTo(0, 0);
      return;
    }
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('.nx-journey .nx-chapter'));
    const id = hash.slice(1) || pathname.split('/')[1];
    indicate(id || 'purpose');
    const chapter = chapters.find(el => el.id === id);
    if (!chapter || id === 'purpose') window.scrollTo(0, 0);
    else chapter.scrollIntoView({ block: 'start' });

    if (id === 'thesis' && state?.claim) {
      const index = DOORS.findIndex(item => item.key === state.claim);
      chapter?.querySelector<HTMLElement>(`[data-claim="${index}"]`)?.focus({ preventScroll: true });
    }

    // Passive scrolling shares one history entry. Explicit chapter links push a new one.
    const sync = () => {
      if ((history.state?.key ?? 'default') !== chapterKey || !chapters[0]?.isConnected) return;
      const current = chapters.filter(el => el.getBoundingClientRect().top <= innerHeight * .45).pop();
      if (!current) return;
      indicate(current.id);
      const path = '/' + current.id;
      if (path === '/purpose' && location.pathname === '/' && !location.hash) return;
      if (location.pathname !== path || location.hash)
        history.replaceState(history.state, '', path + location.search);
    };
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, [showJourney, pathname, hash, chapterKey, state]);

  const toggleMotion = () => {
    try { localStorage.setItem('nx-paused', paused ? 'no' : 'yes'); } catch { /* session only */ }
    pause(!paused);
  };

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('nx-theme', next);
      } catch {
        /* blocked storage — the theme still flips, it just won't be remembered */
      }
      return next;
    });
  };

  if (workId && !workItem) return <Navigate to={roomPath('work')} replace />;
  if (playId && !playItem) return <Navigate to={roomPath('play')} replace />;

  return (
    <>
      <div className="nx-root" data-theme={theme} data-detail={detail || undefined} data-studio={studio || undefined}>
      <div className="nx-sky" ref={skyRef} aria-hidden="true" />
      <header className="nx-top">
        <Link className="nx-brand" to="/" replace={false}>
          <img src={theme === 'dark' ? particleMark : particleMarkLight} alt="" width={26} height={26} />
          <span>toni.ltd</span>
        </Link>
        <nav ref={navRef} className="nx-chapters" aria-label="Chapters">
          {directory.slice(0,4).map(([path,label]) => <Link replace={false} to={path} key={path}>{label}</Link>)}
          <Link replace={false} to="/index">Index <span aria-hidden="true">↗</span></Link>
        </nav>
        <nav className="nx-top__social" aria-label="Elsewhere">
          <a href={SOCIAL.x} target="_blank" rel="noreferrer" aria-label="X">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a href={SOCIAL.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
            </svg>
          </a>
          <button className="nx-theme-toggle" aria-label={paused ? 'Resume motion' : 'Pause motion'} onClick={toggleMotion}>{paused ? '▷' : 'Ⅱ'}</button>
          <button
            type="button"
            className="nx-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          >
            {theme === 'dark' ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            )}
          </button>
        </nav>
      </header>

      {/* —— the thesis as interface —— */}
      <main className="nx-main">
      {detail ? <Suspense fallback={<p>Loading…</p>}><Explore key={pathname} /></Suspense> :
      <div className={showJourney ? 'nx-journey' : 'nx-door-view'}>
      {showJourney ? (
        <>
          <div className="nx-journey-globe" aria-hidden="true">
            <ParticleField dark={theme === 'dark'} scrollDriven />
          </div>
          <section id="purpose" className="nx-chapter nx-chapter--purpose" aria-labelledby="purpose-title">
            <h2 id="purpose-title" className="nx-kicker">Purpose</h2>
            <p className="nx-purpose-statement"><PurposeStatement /></p>
            <Link replace={false} className="nx-chapter-link" to="/thesis">Read the thesis ↓</Link>
          </section>
          <Thesis />
          <ResearchChapter />
          <MapChapter />
          <IndexChapter />
        </>
      ) : (
        <>
          {door && (
            <section className="nx-room" key={pathname} aria-labelledby={item ? undefined : "room-title"}>
              {!item && <header className="nx-room__heading">
                <h1 id="room-title">{door.label}</h1>
                <Link to="/thesis" state={{ claim: door.key }}>
                  {door.full} <span aria-hidden="true">↗</span>
                </Link>
              </header>}
              {studio ? (
                <Suspense fallback={<p>Loading…</p>}>
                  <Studio work={active === 'work'} item={item} dark={theme === 'dark'} paused={paused} toggle={toggleMotion}/>
                </Suspense>
              ) : Panel && <Panel />}
            </section>
          )}
        </>
      )}
      </div>}
      </main>

      <footer className="nx-footer">
        <span>toni limited co. — website built by many intelligences</span>
        <span className="nx-footer__note">
          {/* The essays, from the pool. Hardcoding them was exact at three and wrong at four. */}
          {homeWriting()
            .filter((e) => e.kind === 'essay')
            .map((e, i) => (
              <Fragment key={e.id}>
                {i > 0 ? ' · ' : null}
                <a href={`/read/${e.id}`} onClick={sweepTo(`/read/${e.id}`)}>
                  {e.title}
                </a>
              </Fragment>
            ))}
        </span>
      </footer>
      </div>
    </>
  );
}
