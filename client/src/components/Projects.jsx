import { useDeferredValue, useMemo, useState } from 'react';
import { SectionHeading } from './Experience.jsx';
import { timeAgo, useApp } from '../context.jsx';

export const LANG_COLORS = {
  Java: '#e76f00',
  JavaScript: '#f1e05a',
  'Node.js': '#3c873a',
  Kotlin: '#a97bff',
  React: '#61dafb',
};

const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) },
  recent: { label: 'Recently updated', fn: (a, b, gh) => new Date(gh[b.repo]?.updated || 0) - new Date(gh[a.repo]?.updated || 0) },
  name: { label: 'A → Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Projects() {
  const { cv, github, openProject } = useApp();
  const items = cv.projects;
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState('All');
  const [sort, setSort] = useState('featured');
  const deferredQuery = useDeferredValue(query);

  const langs = ['All', ...new Set(items.map((p) => p.lang))];

  const shown = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return items
      .filter((p) => lang === 'All' || p.lang === lang)
      .filter((p) => !q || [p.name, p.description, p.lang, ...p.tags].join(' ').toLowerCase().includes(q))
      .sort((a, b) => SORTS[sort].fn(a, b, github));
  }, [items, deferredQuery, lang, sort, github]);

  return (
    <section id="projects" className="section section--alt">
      <div className="container">
        <SectionHeading eyebrow="Things I've built" title="Projects" />

        <div className="explorer reveal">
          <label className="explorer__search">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, tech, tags…"
              aria-label="Search projects"
            />
            {query && <button className="explorer__clear" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
          </label>
          <div className="explorer__filters" role="tablist" aria-label="Filter by language">
            {langs.map((l) => (
              <button
                key={l}
                role="tab"
                aria-selected={lang === l}
                className={`chip chip--btn ${lang === l ? 'chip--active' : ''}`}
                onClick={() => setLang(l)}
              >
                {l !== 'All' && <span className="lang__dot" style={{ background: LANG_COLORS[l] }} />}
                {l}
                <span className="chip__count">{l === 'All' ? items.length : items.filter((p) => p.lang === l).length}</span>
              </button>
            ))}
          </div>
          <select className="explorer__sort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort projects">
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </div>

        <p className="explorer__status muted" aria-live="polite">
          Showing {shown.length} of {items.length} projects{deferredQuery && <> matching “{deferredQuery}”</>}
        </p>

        {shown.length === 0 ? (
          <div className="empty">
            <span>🔍</span>
            <p>No projects match that search.</p>
            <button className="btn btn--ghost" onClick={() => { setQuery(''); setLang('All'); }}>Reset filters</button>
          </div>
        ) : (
          <div className="grid grid--3 projects">
            {shown.map((p, i) => {
              const gh = github[p.repo];
              return (
                <button
                  className={`card spotlight project pop ${p.featured ? 'project--featured' : ''}`}
                  style={{ animationDelay: `${i * 45}ms` }}
                  key={p.name}
                  onClick={() => openProject(p)}
                  aria-label={`View details for ${p.name}`}
                >
                  {p.images && <img className="project__img" src={`${import.meta.env.BASE_URL}${p.images[0].src.replace(/^\//, '')}`} alt={p.images[0].alt} width="1440" height="900" loading="lazy" />}
                  <div className="project__top">
                    <svg className="project__icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                    {p.demo ? <span className="pill pill--live">Live demo</span> : p.featured && <span className="pill">Featured</span>}
                  </div>
                  <h3><Highlight text={p.name} q={deferredQuery} /></h3>
                  <p className="muted"><Highlight text={p.short || p.description} q={deferredQuery} /></p>
                  <div className="project__foot">
                    <span className="lang"><span className="lang__dot" style={{ background: LANG_COLORS[p.lang] || 'var(--accent)' }} />{p.lang}</span>
                    {gh?.updated && <span className="project__updated">Updated {timeAgo(gh.updated)}</span>}
                  </div>
                  <span className="project__more">View details <span aria-hidden="true">→</span></span>
                </button>
              );
            })}
          </div>
        )}

        <div className="center reveal">
          <a className="btn btn--ghost" href={cv.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> View all on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

/** Wraps search matches in <mark>. */
export function Highlight({ text, q }) {
  const query = q?.trim();
  if (!query) return text;
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  const lower = query.toLowerCase();
  return text.split(re).map((part, i) => (part.toLowerCase() === lower ? <mark key={i}>{part}</mark> : part));
}

export function GitHubIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}
