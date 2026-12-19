import { useApp } from '../context.jsx';

/**
 * The printed / PDF version: a plain one-column CV that recruiters and
 * applicant-tracking systems can read. Hidden on screen (see "Print" in styles.css).
 */
export default function PrintCV() {
  const { cv } = useApp();
  const jobs = cv.experience.filter((j) => !j.minor);
  const minor = cv.experience.filter((j) => j.minor);
  const contact = [cv.location, cv.phone, cv.email, cv.github?.replace('https://', '')].filter(Boolean);

  return (
    <article className="print-cv">
      <h1>{cv.name}</h1>
      <p className="print-cv__role">{cv.headline}</p>
      <p>{contact.join('  |  ')}</p>

      <h2>Profile</h2>
      <p>{cv.summary}</p>

      <h2>Skills</h2>
      {cv.skills.map((s) => (
        <p className="print-cv__line" key={s.group}><strong>{s.group}:</strong> {s.items.join(', ')}</p>
      ))}

      {cv.projects && (
        <>
          <h2>Projects</h2>
          {cv.projects.map((p) => (
            <p className="print-cv__line" key={p.name}><strong>{p.name}</strong> ({p.lang}): {p.short}</p>
          ))}
        </>
      )}

      <h2>Experience</h2>
      {jobs.map((j) => (
        <section className="print-cv__item" key={j.company}>
          <div className="print-cv__row"><h3>{j.role}, {j.company}</h3><span>{j.period}</span></div>
          <p>{j.summary}</p>
          <ul>{j.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </section>
      ))}
      {minor.length > 0 && <p>Also: {minor.map((m) => `${m.role}, ${m.company} (${m.period})`).join('; ')}</p>}

      <h2>Education and qualifications</h2>
      {cv.education.map((e) => (
        <section className="print-cv__item" key={e.institution}>
          <div className="print-cv__row"><h3>{e.institution}, {e.location}</h3><span>{e.period}</span></div>
          {e.featured.length > 0 && <ul>{e.featured.map((q) => <li key={q.title}>{q.title} ({q.award}): {q.grade}</li>)}</ul>}
          {cv.projects && e.units.length > 0 && <p>Other BTEC units: {e.units.join(', ')}</p>}
          <p>{e.other}</p>
        </section>
      ))}

      <h2>Achievements</h2>
      <ul>{cv.achievements.map((a) => <li key={a.title}><strong>{a.title}:</strong> {a.detail}</li>)}</ul>

      <p style={{ marginTop: '10pt' }}>References {cv.references.toLowerCase()}</p>
    </article>
  );
}
