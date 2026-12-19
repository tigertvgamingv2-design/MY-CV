import { useApp } from '../context.jsx';
import { SectionHeading } from './Experience.jsx';

const ICONS = {
  Development: 'M16 18l6-6-6-6M8 6l-6 6 6 6M14 4l-4 16',
  Infrastructure: 'M2 4h20v6H2zM2 14h20v6H2zM6 7h.01M6 17h.01',
  Leadership: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  Technical: 'M2 4h20v6H2zM2 14h20v6H2zM6 7h.01M6 17h.01',
  Hospitality: 'M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 9.18 0A4 4 0 0 1 18 13.87V21H6zM6 17h12',
  Personal: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
};

export default function Skills() {
  const { cv: { skills: groups, interests } } = useApp();
  return (
    <section id="skills" className="section section--alt">
      <div className="container">
        <SectionHeading eyebrow="What I bring" title="Skills" />
        <div className="grid grid--4">
          {groups.map((g) => (
            <div className="card spotlight skill-card reveal" key={g.group}>
              <div className="skill-card__icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONS[g.group] || ICONS.Personal} />
                </svg>
              </div>
              <h3>{g.group}</h3>
              <ul className="checklist">
                {g.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="interests reveal">
          <span className="muted">Interests:</span>
          {interests.map((i) => <span className="chip" key={i}>{i}</span>)}
        </div>
      </div>
    </section>
  );
}
