import { useEffect, useMemo, useRef, useState } from 'react';
import { ACCENTS, useApp, useScrollLock } from '../context.jsx';
import { linksFor } from './Nav.jsx';

/** Simple fuzzy match: every character of the query appears in order. Returns a score or -1. */
function fuzzy(text, q) {
  if (!q) return 0;
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct !== -1) return 100 - direct; // substring matches rank highest
  let ti = 0;
  for (const ch of q) {
    ti = t.indexOf(ch, ti);
    if (ti === -1) return -1;
    ti++;
  }
  return 10;
}

export default function CommandPalette() {
  const app = useApp();
  const { paletteOpen: open, setPaletteOpen, cv } = app;
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  useScrollLock(open);

  const close = () => setPaletteOpen(false);

  const items = useMemo(() => [
    ...linksFor(cv).map(([id, label]) => ({ group: 'Go to', label, icon: '↳', run: () => app.goTo(id) })),
    ...(cv.projects || []).map((p) => ({ group: 'Projects', label: p.name, hint: p.lang, icon: '◆', run: () => app.openProject(p) })),
    ...(app.hasDemo ? [{ group: 'Actions', label: 'Try the live kitchen demo', icon: '▶', run: app.openDemo }] : []),
    { group: 'Actions', label: 'Copy email address', icon: '📋', run: app.copyEmail },
    { group: 'Actions', label: `Switch to ${app.theme === 'dark' ? 'light' : 'dark'} mode`, icon: app.theme === 'dark' ? '☀' : '☾', run: app.toggleTheme },
    { group: 'Actions', label: 'Download CV as PDF', icon: '⤓', run: () => setTimeout(() => window.print(), 150) },
    ...(cv.github ? [{ group: 'Actions', label: 'Open GitHub profile', icon: '↗', run: () => window.open(cv.github, '_blank', 'noopener') }] : []),
    { group: 'Actions', label: 'Send me a message', icon: '✉', run: () => app.goTo('contact') },
    ...Object.entries(ACCENTS).map(([k, c]) => ({
      group: 'Accent colour', label: `${c.label} accent`, icon: '●', color: c.a,
      run: () => { app.setAccent(k); app.toast(`${c.label} theme applied`, '🎨'); },
    })),
  ], [app, cv]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items
      .map((it) => ({ ...it, score: fuzzy(`${it.label} ${it.hint || ''} ${it.group}`, query) }))
      .filter((it) => it.score >= 0)
      .sort((a, b) => (query ? b.score - a.score : 0));
  }, [items, q]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const run = (it) => {
    close();
    it?.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(results[active]); }
    else if (e.key === 'Escape') close();
  };

  // Render grouped, but keep a flat index for keyboard navigation.
  let i = -1;
  const groups = results.reduce((acc, it) => {
    (acc[it.group] ||= []).push(it);
    return acc;
  }, {});

  return (
    <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette__panel">
        <div className="palette__search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={cv.projects ? 'Search sections, projects, actions…' : 'Search sections and actions…'}
            aria-label="Search commands"
            aria-activedescendant={`cmd-${active}`}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette__list" ref={listRef} role="listbox">
          {results.length === 0 && <p className="palette__empty">No results for “{q}”</p>}
          {Object.entries(groups).map(([group, list]) => (
            <div key={group}>
              <p className="palette__group">{group}</p>
              {list.map((it) => {
                i++;
                const idx = i;
                return (
                  <button
                    key={group + it.label}
                    id={`cmd-${idx}`}
                    data-i={idx}
                    role="option"
                    aria-selected={idx === active}
                    className={`palette__item ${idx === active ? 'is-active' : ''}`}
                    onMouseMove={() => setActive(idx)}
                    onClick={() => run(it)}
                  >
                    <span className="palette__icon" style={it.color ? { color: it.color } : undefined}>{it.icon}</span>
                    <span>{it.label}</span>
                    {it.hint && <span className="palette__hint">{it.hint}</span>}
                    {idx === active && <kbd className="palette__enter">↵</kbd>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="palette__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
