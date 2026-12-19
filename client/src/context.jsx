import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const ACCENTS = {
  violet: { label: 'Violet', a: '#7c6dff', b: '#22d3ee' },
  ocean: { label: 'Ocean', a: '#3b82f6', b: '#06b6d4' },
  emerald: { label: 'Emerald', a: '#10b981', b: '#a3e635' },
  sunset: { label: 'Sunset', a: '#f97316', b: '#ec4899' },
  rose: { label: 'Rose', a: '#f43f5e', b: '#a855f7' },
};

/** Holds everything shared across the page: CV data, theme, accent, toasts, modals. */
export function AppProvider({ cv, children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  );
  const [accent, setAccent] = useState(() => localStorage.getItem('accent') || 'violet');
  const [toasts, setToasts] = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [project, setProject] = useState(null);
  const [github, setGithub] = useState({});
  const hasDemo = Boolean(cv.projects?.some((p) => p.demo));
  const [demoOpen, setDemoOpen] = useState(() => hasDemo && window.location.hash === '#demo');
  const idRef = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const { a, b } = ACCENTS[accent] || ACCENTS.violet;
    document.documentElement.style.setProperty('--accent', a);
    document.documentElement.style.setProperty('--accent-2', b);
    localStorage.setItem('accent', accent);
  }, [accent]);

  useEffect(() => {
    fetch('/api/github')
      .then((r) => r.json())
      .then((d) => setGithub(d.repos || {}))
      .catch(() => {});
  }, []);

  // Ctrl/Cmd + K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toast = useCallback((message, icon = '✓') => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(cv.email);
      toast('Email copied to clipboard', '📋');
    } catch {
      window.location.href = `mailto:${cv.email}`;
    }
  }, [cv.email, toast]);

  // The demo has its own link (/#demo), so it can be shared directly.
  const openDemo = useCallback(() => {
    setProject(null);
    setDemoOpen(true);
    window.history.replaceState(null, '', '#demo');
  }, []);
  const closeDemo = useCallback(() => {
    setDemoOpen(false);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  const goTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const value = useMemo(
    () => ({
      cv, theme, setTheme, accent, setAccent, toast, copyEmail, goTo, github,
      paletteOpen, setPaletteOpen, project, openProject: setProject,
      hasDemo, demoOpen, openDemo, closeDemo,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    }),
    [cv, theme, accent, toast, copyEmail, goTo, github, paletteOpen, project, hasDemo, demoOpen, openDemo, closeDemo]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}><span>{t.icon}</span>{t.message}</div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

/** "3 days ago" style relative dates. */
export function timeAgo(iso) {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, sec] of units) {
    const n = Math.floor(s / sec);
    if (n >= 1) return `${n} ${u}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/** Lock page scroll while a modal is open. */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [locked]);
}
