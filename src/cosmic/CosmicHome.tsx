import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CURRENT_THESIS } from '../home/data';
import { SITE_NAV } from '../site/nav';
import { HOME_ENCOUNTERS } from './selection';
import background from './art/background.webp';
import diffraction from './art/diffraction.webp';
import moons from './art/moons.webp';
import nebula from './art/nebula.webp';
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
  return (
    <div className="cosmic">
      <main>
        <section id="sky" className="cosmic-sky" aria-label="toni.ltd">
          <div className="cosmic-background" style={{ backgroundImage: `url(${background})` }} aria-hidden="true" />
          <div className="cosmic-atmosphere" aria-hidden="true" />
          <img className="cosmic-art cosmic-nebula-glow" src={nebulaSmall} alt="" aria-hidden="true" />
          <img
            className="cosmic-art cosmic-nebula"
            src={nebula}
            srcSet={NEBULA_SRCSET}
            sizes={NEBULA_SIZES}
            alt=""
            fetchPriority="high"
          />
          <img className="cosmic-art cosmic-star" src={star} alt="" />
          <img className="cosmic-art cosmic-moons" src={moons} alt="" />
          <img className="cosmic-art cosmic-diffraction" src={diffraction} alt="" />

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
            <a key={e.slug} className={`cosmic-label cosmic-label--${e.place}`} href={e.href}>
              {e.title}
              <span className="cosmic-dash" aria-hidden="true" />
            </a>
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
