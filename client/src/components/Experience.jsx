import { useState } from 'react';
import { useApp } from '../context.jsx';
import { useReveal } from '../hooks.js';

export default function Experience() {
  const { cv: { experience: items } } = useApp();
  const main = items.filter((i) => !i.minor);
  const minor = items.filter((i) => i.minor);
  const types = ['All', ...new Set(main.map((i) => i.type))];
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? main : main.filter((i) => i.type === filter);
  useReveal(filter);

  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHeading eyebrow="Career" title="Experience" />

        <div className="filters reveal" role="tablist" aria-label="Filter experience">
          {types.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={filter === t}
              className={`chip chip--btn ${filter === t ? 'chip--active' : ''}`}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <ol className="timeline">
          {shown.map((job) => (
            <li className="timeline__item reveal" key={job.company + job.role}>
              <span className={`timeline__dot type-${job.type.toLowerCase()}`} />
              <article className="card spotlight">
                <header className="card__head">
                  <div className="card__title">
                    <span className={`avatar type-${job.type.toLowerCase()}`} aria-hidden="true">
                      {job.company.replace(/[^A-Za-z]/g, '').slice(0, 1)}
                    </span>
                    <div>
                      <h3>{job.role}</h3>
                      <p className="card__company">{job.company}</p>
                    </div>
                  </div>
                  <div className="card__meta">
                    <span className="period">{job.period}</span>
                    {/present/i.test(job.period) && <span className="pill pill--live">Current</span>}
                  </div>
                </header>
                <p className="card__summary">{job.summary}</p>
                <ul className="bullets">
                  {job.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
                <div className="tags">
                  {job.tags.map((t) => <span className="chip" key={t}>{t}</span>)}
                </div>
              </article>
            </li>
          ))}
        </ol>

        {minor.length > 0 && (
          <p className="minor-roles reveal">
            <span className="muted">Also:</span>{' '}
            {minor.map((m, i) => (
              <span key={m.company}>
                {i > 0 && ' · '}
                {m.role}, {m.company} <span className="muted">({m.period})</span>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title }) {
  return (
    <div className="section__heading reveal">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
    </div>
  );
}
