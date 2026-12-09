import { GlimmProvider } from 'glimm/react';
import { GLIMM_ENTER } from '../home/glimmEnter';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SOCIAL } from '../home/data';
import { SITE_NAV, inRoom } from './nav';
import { ThemeContext, type Theme } from './theme';
import './site.css';

function initialTheme(): Theme {
  // A browser set to block site data throws on access, not on read. Reaching for the
  // remembered theme must never be the reason the page fails to render.
  try {
    const saved = window.localStorage.getItem('nx-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* blocked storage — fall through to the system preference */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="nx-theme-toggle"
      onClick={onToggle}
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
  );
}

/**
 * The interior of the site: a quiet column with the same four doors as the homepage and a
 * way home. Each room keeps its own rendering inside it.
 */
export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('nx-dark', theme === 'dark');
    return () => document.documentElement.classList.remove('nx-dark');
  }, [theme]);

  useEffect(() => {
    document.title = title === 'toni.ltd' ? title : `${title} · toni.ltd`;
  }, [title]);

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

  return (
    <div className="nx-root" data-theme={theme}>
      <header className="nx-top">
        <Link to="/" className="nx-brand" aria-label="toni.ltd, home">
          toni<span className="nx-brand__dot">.</span>ltd
        </Link>
        <div className="nx-top__social">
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
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>
      <nav className="site-nav" aria-label="Site">
        {SITE_NAV.map((item) => {
          const here = inRoom(pathname, item.rooms);
          return (
            <Link
              key={item.to}
              to={item.to}
              className="site-nav__link"
              data-active={here || undefined}
              aria-current={pathname === item.to ? 'page' : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <main className="site-main">
        <ThemeContext.Provider value={theme}><GlimmProvider {...GLIMM_ENTER}>{children}</GlimmProvider></ThemeContext.Provider>
      </main>
      <footer className="nx-footer">
        <Link to="/">toni.ltd</Link>
        <Link to="/thesis">Thesis and history</Link>
      </footer>
    </div>
  );
}
