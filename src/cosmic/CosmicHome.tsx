import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { CURRENT_THESIS } from '../home/data';
import { SITE_NAV } from '../site/nav';
import {
  departureHref,
  isPlainClick,
  prefetchEncounter,
  rememberDeparture,
  takeDeparture,
} from './departure';
import { LiveDiffraction } from './LiveDiffraction';
import { LiveMoons, type MoonsNow } from './LiveMoons';
import { HOME_ENCOUNTERS, type HomeEncounter, type SkyPlace } from './selection';
import background from './art/background.webp';
import diffractionStill from './art/diffraction-computed.webp';
import moons from './art/moons.webp';
import nebula from './art/nebula.webp';
import nebulaGlow from './art/nebula-glow.webp';
import nebulaSmall from './art/nebula-1000.webp';
import star from './art/star.webp';
import './cosmic.css';

const SKY = '#070709';

// The composition sets the thesis's first line on two lines, broken before "the whole world".
const SUBTHESIS = CURRENT_THESIS[0] ?? '';
const SUBTHESIS_BREAK = SUBTHESIS.indexOf(' the whole world');
const SUBTHESIS_LEAD = SUBTHESIS_BREAK < 0 ? SUBTHESIS : SUBTHESIS.slice(0, SUBTHESIS_BREAK);
const SUBTHESIS_TAIL = SUBTHESIS_BREAK < 0 ? '' : SUBTHESIS.slice(SUBTHESIS_BREAK + 1);
const NEBULA_SRCSET = `${nebulaSmall} 1000w, ${nebula} 1679w`;
// The nebula is min(82vw, 109.33svh) wide on a desktop and 132vw on a phone.
const NEBULA_SIZES = '(max-width: 760px) 132vw, min(82vw, 109.33svh)';

/** The ground behind the page, the browser chrome's tint and the tab title, while home is open. */
function useSkyGround() {
  useEffect(() => {
    document.title = 'toni.ltd';
    const root = document.documentElement;
    root.classList.add('cosmic-sky');
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = meta?.content;
    if (meta) meta.content = SKY;
    return () => {
      root.classList.remove('cosmic-sky');
      if (meta && previous) meta.content = previous;
    };
  }, []);
}

// Long enough for the sky to go dark around the chosen light; short enough not to be a loader.
const DEPARTURE_MS = 520;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Leaving for an encounter: the sky darkens toward the chosen point, then the study's own
 * page loads — dark too, so the light carries across. Coming back restores place and focus.
 */
function useDepartures() {
  const [departing, setDeparting] = useState<SkyPlace | null>(null);
  const labels = useRef(new Map<string, HTMLAnchorElement>());

  useEffect(() => {
    const back = takeDeparture();
    if (back) {
      window.scrollTo(0, back.scrollY);
      labels.current.get(back.slug)?.focus({ preventScroll: true });
    }
    // Back/forward cache restores the page as it was left: mid-departure, sky dark.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setDeparting(null);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const depart = (e: MouseEvent<HTMLAnchorElement>, encounter: HomeEncounter) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    rememberDeparture(encounter.slug);
    const href = e.currentTarget.href;
    if (prefersReducedMotion()) {
      window.location.assign(href);
      return;
    }
    setDeparting(encounter.place);
    window.setTimeout(() => window.location.assign(href), DEPARTURE_MS);
  };

  const register = (slug: string) => (node: HTMLAnchorElement | null) => {
    if (node) labels.current.set(slug, node);
    else labels.current.delete(slug);
  };

  return { departing, depart, register };
}

/** What the four points are, said plainly for anyone who looks closer. */
function moonsNote(now: MoonsNow | null): string {
  if (!now) return 'Jupiter and its four large moons';
  const time = now.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const spacing = now.layout.eased ? 'spacing eased where two would merge' : 'spacing to scale';
  const hidden = now.layout.hidden.length ? ` · ${now.layout.hidden.join(' and ')} at the disc` : '';
  return `Jupiter and its moons at ${time}, computed · ${spacing}${hidden}`;
}

/** What each light is, for anyone who looks closer: computed, or an artist's impression. */
const NOTES: Record<Exclude<SkyPlace, 'moons'>, string> = {
  star: 'The guest star of 1054, whose remnant is the Crab Nebula · artist’s impression',
  diffraction: 'Calculated from a model helix, ten units to a turn · not a photograph',
};

function noteFor(place: SkyPlace, moonsNow: MoonsNow | null): string {
  return place === 'moons' ? moonsNote(moonsNow) : NOTES[place];
}

function ThesisBelow() {
  const [first, ...rest] = CURRENT_THESIS;
  return (
    <section id="thesis" className="cosmic-thesis" aria-labelledby="cosmic-thesis-heading">
      <div className="cosmic-thesis__inner">
        <p className="cosmic-eyebrow">The current thesis</p>
        <div className="cosmic-thesis__rule" aria-hidden="true" />
        <h2 id="cosmic-thesis-heading">{first}</h2>
        <div className="cosmic-thesis__body">
          {rest.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <p className="cosmic-thesis__links">
          <Link className="cosmic-quiet-link" to="/thesis">
            The thesis and its history <span aria-hidden="true">→</span>
          </Link>
          <a className="cosmic-quiet-link" href="#sky">
            Return to the sky <span aria-hidden="true">↑</span>
          </a>
        </p>
      </div>
    </section>
  );
}

/**
 * The entrance: one composition — the purpose, a star, four points of light, the shadow of
 * a structure, and a nebula — each point leading to the encounter it names. The text is
 * native; the imagery sits behind it and is decorative except where a link names it.
 */
export function CosmicHome() {
  useSkyGround();
  const { departing, depart, register } = useDepartures();
  const [moonsNow, setMoonsNow] = useState<MoonsNow | null>(null);
  return (
    <div className="cosmic" data-departing={departing ?? undefined}>
      <main>
        <section id="sky" className="cosmic-sky" aria-label="toni.ltd">
          <div className="cosmic-background" style={{ backgroundImage: `url(${background})` }} aria-hidden="true" />
          <div className="cosmic-atmosphere" aria-hidden="true" />
          <img className="cosmic-art cosmic-nebula-glow" src={nebulaGlow} alt="" aria-hidden="true" />
          <img
            className="cosmic-art cosmic-nebula"
            src={nebula}
            srcSet={NEBULA_SRCSET}
            sizes={NEBULA_SIZES}
            alt=""
            fetchPriority="high"
          />
          <img className="cosmic-art cosmic-star" src={star} alt="" />
          <LiveMoons art={moons} onNow={setMoonsNow} />
          <LiveDiffraction still={diffractionStill} />

          <header className="cosmic-topbar">
            <Link className="cosmic-wordmark" to="/" aria-current="page">
              toni.ltd
            </Link>
            <nav className="cosmic-nav" aria-label="Site">
              {SITE_NAV.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>

          <div className="cosmic-statement">
            <h1>
              We understand not simply to<br className="cosmic-br" /> know, but to become capable of
              <br className="cosmic-br" /> discovering what we cannot yet
              <br className="cosmic-br" /> imagine.
            </h1>
            <div className="cosmic-rule" aria-hidden="true" />
            <Link className="cosmic-subthesis" to="/thesis">
              {SUBTHESIS_LEAD}
              <br />
              {SUBTHESIS_TAIL}
            </Link>
          </div>

          {HOME_ENCOUNTERS.map((e) => (
            // A study is its own static page, not a route of this app: a plain link loads it.
            <a
              key={e.slug}
              ref={register(e.slug)}
              className={`cosmic-label cosmic-label--${e.place}`}
              href={departureHref(e.href)}
              onClick={(event) => depart(event, e)}
              onPointerEnter={() => prefetchEncounter(e.href)}
              onFocus={() => prefetchEncounter(e.href)}
              aria-describedby={`cosmic-note-${e.place}`}
            >
              {e.title}
              <span className="cosmic-dash" aria-hidden="true" />
            </a>
          ))}

          {HOME_ENCOUNTERS.map((e) => (
            <span key={e.place} id={`cosmic-note-${e.place}`} className={`cosmic-note cosmic-note--${e.place}`}>
              {noteFor(e.place, moonsNow)}
            </span>
          ))}

          <a className="cosmic-scroll" href="#thesis">
            <span className="cosmic-scroll__mark" aria-hidden="true" />
            <span>Scroll</span>
            <span className="cosmic-sr"> to the current thesis</span>
          </a>
          <p className="cosmic-credit">
            <span>
              Crab Nebula <span className="cosmic-credit__slash">/</span> M1
            </span>
            <span className="cosmic-credit__note">· Artist’s impression</span>
          </p>
        </section>
        <ThesisBelow />
      </main>
    </div>
  );
}
