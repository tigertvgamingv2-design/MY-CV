import { useApp } from '../context.jsx';
import { SectionHeading } from './Experience.jsx';

export default function Education() {
  const { cv: { education: items } } = useApp();
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionHeading eyebrow="Learning" title="Education & Qualifications" />
        <div className="edu">
          {items.map((e) => (
            <article className="card edu__card reveal" key={e.institution}>
              <header className="card__head">
                <div>
                  <h3>{e.institution}</h3>
                  <p className="card__company">{e.location}</p>
                </div>
                {e.period && <span className="period">{e.period}</span>}
              </header>

              {e.featured.length > 0 && (
                <div className="quals">
                  {e.featured.map((q) => (
                    <div className={`qual ${q.grade === 'Distinction' ? 'qual--top' : ''}`} key={q.title}>
                      <span className="qual__grade">{q.grade}</span>
                      <span className="qual__title">{q.title}</span>
                      <span className="qual__award">{q.award}</span>
                    </div>
                  ))}
                </div>
              )}

              {e.units.length > 0 && (
                <>
                  <p className="label">BTEC IT units also completed</p>
                  <div className="tags">
                    {e.units.map((u) => <span className="chip" key={u}>{u}</span>)}
                  </div>
                </>
              )}

              {e.other && <p className="card__summary">{e.other}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
