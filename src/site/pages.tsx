import { useCallback } from 'react';
import { Link, Navigate, useMatch, useNavigate } from 'react-router-dom';
import {
  ACCENT,
  ACCENT_DARK,
  CURRENT_THESIS,
  CURRENT_THESIS_DATE,
  CURRENT_THESIS_STATUS,
  HISTORICAL_THESIS,
  HOME_PURPOSE,
  homePlay,
  homeWork,
} from '../home/data';
import { SignalMark } from '../home/SignalMark';
import { ENCOUNTERS, encounterPath } from './encounters';
import {
  EssaysPanel,
  HelloPanel,
  NowPanel,
  PlayModal,
  PlayPanel,
  WhoPanel,
  WorkModal,
  WorkPanel,
} from './rooms';
import { SiteFrame } from './SiteFrame';
import { useSiteTheme } from './theme';

function PageTitle({ children }: { children: string }) {
  return <h1 className="site-title">{children}</h1>;
}

export function WorkPage() {
  const navigate = useNavigate();
  const id = useMatch('/work/:id')?.params.id;
  const item = id ? homeWork().find((w) => w.id === id) : undefined;
  const close = useCallback(() => navigate('/work', { replace: true }), [navigate]);
  if (id && !item) return <Navigate to="/work" replace />;
  return (
    <SiteFrame title={item?.title ?? "work"}>
      <PageTitle>work</PageTitle>
      <WorkPanel />
      {item ? <WorkModal key={item.id} item={item} onClose={close} /> : null}
    </SiteFrame>
  );
}

export function WritingPage() {
  return (
    <SiteFrame title="writing">
      <PageTitle>writing</PageTitle>
      <EssaysPanel />
    </SiteFrame>
  );
}

export function PlayPage() {
  const navigate = useNavigate();
  const id = useMatch('/play/:id')?.params.id;
  const item = id ? homePlay().find((p) => p.id === id) : undefined;
  const close = useCallback(() => navigate('/play', { replace: true }), [navigate]);
  if (id && !item) return <Navigate to="/play" replace />;
  return (
    <SiteFrame title={item?.title ?? "play"}>
      <PageTitle>play</PageTitle>
      <PlayPanel />
      {item ? <PlayModal key={item.id} item={item} onClose={close} /> : null}
    </SiteFrame>
  );
}

function AboutLinks() {
  return (
    <nav aria-label="About" className="site-letters">
      <Link to="/now">Now <span aria-hidden="true">→</span></Link>
      <Link to="/hi">Contact <span aria-hidden="true">→</span></Link>
    </nav>
  );
}

export function AboutPage() {
  return (
    <SiteFrame title="about">
      <PageTitle>about</PageTitle>
      <WhoPanel />
      <AboutLinks />
    </SiteFrame>
  );
}

export function NowPage() {
  return (
    <SiteFrame title="now">
      <PageTitle>now</PageTitle>
      <NowPanel />
      <p className="site-aside"><Link to="/who">← About</Link></p>
    </SiteFrame>
  );
}

export function HelloPage() {
  return (
    <SiteFrame title="hi">
      <PageTitle>hi</PageTitle>
      <HelloPanel />
      <p className="site-aside"><Link to="/who">← About</Link></p>
    </SiteFrame>
  );
}

export function EncountersPage() {
  return (
    <SiteFrame title="encounters">
      <PageTitle>encounters</PageTitle>
      <ol className="site-encounters">
        {ENCOUNTERS.map((e) => (
          <li key={e.slug}>
            {/* A study is its own page; a plain link loads it rather than routing inside the app. */}
            <a href={encounterPath(e.slug)}>
              <span className="site-encounters__n">{e.numeral}</span>
              <span className="site-encounters__title">{e.title}</span>
              <span className="site-encounters__summary">{e.summary}</span>
              <span className="nx-kicker">{e.length}</span>
            </a>
          </li>
        ))}
      </ol>
      <p className="site-aside">
        <Link to="/play">Play sketches →</Link>
      </p>
    </SiteFrame>
  );
}

function PreviousThesis() {
  const dark = useSiteTheme() === 'dark';
  return (
    <details className="nx-history">
      <summary className="nx-history__toggle">{HISTORICAL_THESIS.label}</summary>
      <div className="nx-history__body">
        <p className="nx-history__note">{HISTORICAL_THESIS.note}</p>
        <ol className="nx-history__list">
          {HISTORICAL_THESIS.lines.map((item) => (
            <li key={item.text} className="nx-history__item">
              <span className="nx-history__mark">
                <SignalMark
                  kind={item.mark}
                  size={20}
                  accent={dark ? ACCENT_DARK : ACCENT}
                  ink={dark ? '#8a8071' : '#7a7266'}
                  mid={dark ? '#6c655a' : '#9c9487'}
                />
              </span>
              <span className="nx-history__text">{item.text}</span>
            </li>
          ))}
        </ol>
        <div className="nx-history__links">
          <a href={HISTORICAL_THESIS.seedHref} target="_blank" rel="noreferrer">
            fieldwork/seed.md ↗
          </a>
          <a href={HISTORICAL_THESIS.closeHref} target="_blank" rel="noreferrer">
            round 001 closeout ↗
          </a>
        </div>
      </div>
    </details>
  );
}

export function ThesisPage() {
  return (
    <SiteFrame title="the current thesis">
      <h1 className="site-title site-title--shown">the current thesis</h1>
      <p className="site-purpose">{HOME_PURPOSE}</p>
      <section aria-label={`Provisional thesis, ${CURRENT_THESIS_DATE}`}>
        <span className="nx-kicker">provisional thesis · {CURRENT_THESIS_DATE}</span>
        <ol className="site-thesis">
          {CURRENT_THESIS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <p className="site-thesis__status">{CURRENT_THESIS_STATUS}</p>
      </section>
      <PreviousThesis />
    </SiteFrame>
  );
}
