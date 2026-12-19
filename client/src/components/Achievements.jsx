import { useApp } from '../context.jsx';
import { SectionHeading } from './Experience.jsx';

export default function Achievements() {
  const { cv: { achievements: items } } = useApp();
  return (
    <section id="achievements" className="section section--alt">
      <div className="container">
        <SectionHeading eyebrow="Beyond work" title="Achievements" />
        <div className="grid grid--3">
          {items.map((a, i) => (
            <div className="card spotlight achievement reveal" key={a.title}>
              <span className="achievement__num">0{i + 1}</span>
              <h3>{a.title}</h3>
              <p className="muted">{a.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
