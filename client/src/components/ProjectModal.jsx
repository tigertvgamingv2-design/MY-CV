import { useEffect, useRef, useState } from 'react';
import { timeAgo, useApp, useScrollLock } from '../context.jsx';
import { GitHubIcon, LANG_COLORS } from './Projects.jsx';

export default function ProjectModal() {
  const { cv, project, openProject, github, openDemo } = useApp();
  const panelRef = useRef(null);
  const lastFocus = useRef(null);
  const open = Boolean(project);
  useScrollLock(open);

  const list = cv.projects;
  const index = project ? list.findIndex((p) => p.name === project.name) : -1;
  const go = (d) => openProject(list[(index + d + list.length) % list.length]);

  useEffect(() => {
    if (!open) return;
    lastFocus.current ??= document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') openProject(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index]);

  // Return focus to whatever opened the modal.
  useEffect(() => {
    if (!open && lastFocus.current) {
      lastFocus.current.focus?.({ preventScroll: true });
      lastFocus.current = null;
    }
  }, [open]);

  if (!project) return null;
  const gh = github[project.repo];
  const url = project.repo && `${cv.github}/${project.repo}`;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.target === e.currentTarget && openProject(null)}>
      <div className="modal__panel" key={project.name} ref={panelRef} tabIndex={-1}>
        <div className="modal__hero">
          <div className="modal__badge">
            <span className="lang__dot" style={{ background: LANG_COLORS[project.lang] || 'var(--accent)' }} />
            {project.lang}
            {project.featured && <span className="pill">Featured</span>}
            {project.testsBadge && <TestsBadge key={project.name} src={project.testsBadge} />}
          </div>
          <h3 id="modal-title">{project.name}</h3>
          {project.repo && <p className="modal__repo">github.com/…/{project.repo}</p>}
          <button className="icon-btn modal__close" onClick={() => openProject(null)} aria-label="Close">✕</button>
        </div>

        <div className="modal__body">
          <p>{project.description}</p>

          {project.images && (
            <figure className="modal__shots">
              {project.images.map((im) => (
                <a key={im.src} href={`${import.meta.env.BASE_URL}${im.src.replace(/^\//, '')}`} target="_blank" rel="noreferrer" aria-label={`Open full size: ${im.alt}`}>
                  <img src={`${import.meta.env.BASE_URL}${im.src.replace(/^\//, '')}`} alt={im.alt} width="1440" height="900" />
                </a>
              ))}
              {project.imageNote && <figcaption className="muted small">{project.imageNote}</figcaption>}
            </figure>
          )}

          {project.repo && <div className="modal__stats">
            <Stat label="Last updated" value={gh ? timeAgo(gh.updated) : '—'} />
            <Stat label="Created" value={gh?.created ? new Date(gh.created).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—'} />
            <Stat label="Stars" value={gh ? `★ ${gh.stars}` : '—'} />
            <Stat label="Repo size" value={gh ? `${Math.max(1, Math.round(gh.sizeKb))} KB` : '—'} />
          </div>}
          {project.repo && !gh && <p className="muted small">Live GitHub stats unavailable right now.</p>}

          <p className="label">Built with</p>
          <div className="tags">
            {project.tags.map((t) => <span className="chip" key={t}>{t}</span>)}
          </div>
        </div>

        <div className="modal__foot">
          <div className="modal__nav">
            <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous project">←</button>
            <span className="muted small">{index + 1} / {list.length}</span>
            <button className="icon-btn" onClick={() => go(1)} aria-label="Next project">→</button>
          </div>
          <div className="modal__actions">
            {url && <a className={`btn ${project.demo ? 'btn--ghost' : ''}`} href={url} target="_blank" rel="noreferrer"><GitHubIcon /> View code</a>}
            {project.demo && <button className="btn" onClick={openDemo}><span aria-hidden="true">▶</span> Try it live</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** GitHub's own "tests passing" badge. Stays hidden until the tests have run on GitHub. */
function TestsBadge({ src }) {
  const [state, setState] = useState('loading');
  if (state === 'failed') return null;
  return <img src={src} alt="Automated tests: current status from GitHub" hidden={state === 'loading'} onLoad={() => setState('ready')} onError={() => setState('failed')} />;
}

function Stat({ label, value }) {
  return (
    <div className="mstat">
      <span className="mstat__value">{value}</span>
      <span className="mstat__label">{label}</span>
    </div>
  );
}
