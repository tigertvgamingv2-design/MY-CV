import { useEffect, useRef, useState } from 'react';
import { GitHubIcon } from './Projects.jsx';
import Terminal from './Terminal.jsx';
import { useApp } from '../context.jsx';

export default function Hero() {
  const { cv, hasDemo, openDemo } = useApp();
  const [first, ...rest] = cv.name.split(' ');

  return (
    <section id="about" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__grid-lines" />
        <div className="hero__glow hero__glow--1" />
        <div className="hero__glow hero__glow--2" />
      </div>
      <div className="container">
        <div className="hero__grid">
          <div className="hero__text reveal">
            <span className="badge"><span className="dot" /> Open to new opportunities</span>
            <h1>
              {first} <span className="gradient">{rest.slice(-1)}</span>
            </h1>
            <p className="hero__headline">
              {cv.headline.split(' · ').map((h, i) => (
                <span key={h} className="hero__role">{i > 0 && <span className="sep">/</span>}{h}</span>
              ))}
            </p>
            <p className="hero__summary">{cv.summary}</p>

            <div className="hero__cta">
              <a href={`#${cv.sections[0]}`} className="btn">See my {cv.projects ? 'work' : 'experience'} <span aria-hidden="true">→</span></a>
              {hasDemo && <button className="btn btn--ghost" onClick={openDemo}><span aria-hidden="true">▶</span> Live demo</button>}
              {cv.github && <a href={cv.github} className="btn btn--ghost" target="_blank" rel="noreferrer"><GitHubIcon /> GitHub</a>}
              <button className="btn btn--ghost" onClick={() => window.print()}>
                Save PDF
              </button>
            </div>

            <ul className="contact-line">
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {cv.location}
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
                <a href={`mailto:${cv.email}`}>{cv.email}</a>
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <a href={`tel:${cv.phone.replace(/\s/g, '')}`}>{cv.phone}</a>
              </li>
            </ul>
          </div>

          <div className="hero__card reveal">
            {cv.glance ? (
              <div className="card glance">
                <h2>At a glance</h2>
                <ul className="checklist">{cv.glance.map((g) => <li key={g}>{g}</li>)}</ul>
              </div>
            ) : (
              <Terminal />
            )}
          </div>
        </div>

        <div className="stats reveal">
          {cv.stats.map((s) => (
            <div className="stat" key={s.label}>
              <CountUp className="stat__value" value={s.value} />
              <span className="stat__label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Animates the numeric part of a value like "16" or "6+" when it scrolls into view. */
function CountUp({ value, className }) {
  const ref = useRef(null);
  const match = String(value).match(/^(\d+)(.*)$/);
  const [n, setN] = useState(match ? 0 : null);

  useEffect(() => {
    if (!match) return;
    const target = Number(match[1]);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / 1100, 1);
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);

  return <span ref={ref} className={className}>{match ? `${n}${match[2]}` : value}</span>;
}
