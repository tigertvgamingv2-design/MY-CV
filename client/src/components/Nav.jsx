import { useEffect, useRef, useState } from 'react';
import { useActiveSection } from '../hooks.js';
import { ACCENTS, useApp } from '../context.jsx';
import { GitHubIcon } from './Projects.jsx';

export const LINKS = [
  ['about', 'About'],
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['achievements', 'Achievements'],
  ['contact', 'Contact'],
];

/** Nav links for the sections this version of the CV shows. */
export const linksFor = (cv) => LINKS.filter(([id]) => id === 'about' || cv.sections.includes(id));

export default function Nav() {
  const { cv, theme, toggleTheme, setPaletteOpen } = useApp();
  const links = linksFor(cv);
  const active = useActiveSection(links.map(([id]) => id));
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const initials = cv.name.split(' ').filter((_, i, a) => i === 0 || i === a.length - 1).map((n) => n[0]).join('');

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#about" className="nav__brand" aria-label="Back to top">
          <span className="logo">{initials}</span>
        </a>

        <nav className={`nav__links ${open ? 'open' : ''}`} aria-label="Sections">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button className="search-btn" onClick={() => setPaletteOpen(true)} aria-label="Open command palette">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <AccentPicker />
          <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>
          {cv.github && <a className="icon-btn nav__gh" href={cv.github} target="_blank" rel="noreferrer" aria-label="GitHub profile"><GitHubIcon /></a>}
          <button className="btn btn--small nav__pdf" onClick={() => window.print()}>Download PDF</button>
          <button className="icon-btn nav__burger" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M3 6h18M3 12h18M3 18h18'}/></svg>
          </button>
        </div>
      </div>
    </header>
  );
}

function AccentPicker() {
  const { accent, setAccent, toast } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="accent" ref={ref}>
      <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="Change accent colour" aria-expanded={open}>
        <span className="accent__swatch" />
      </button>
      {open && (
        <div className="accent__menu" role="menu">
          <p className="accent__title">Accent colour</p>
          {Object.entries(ACCENTS).map(([key, c]) => (
            <button
              key={key}
              role="menuitemradio"
              aria-checked={accent === key}
              className={`accent__opt ${accent === key ? 'is-on' : ''}`}
              onClick={() => { setAccent(key); toast(`${c.label} theme applied`, '🎨'); setOpen(false); }}
            >
              <span className="accent__dot" style={{ background: `linear-gradient(135deg, ${c.a}, ${c.b})` }} />
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
