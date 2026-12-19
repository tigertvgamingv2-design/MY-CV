import { useApp } from '../context.jsx';

/** Infinite scrolling strip of technologies. */
export default function TechStrip() {
  const items = useApp().cv.techStack || [];
  if (!items.length) return null;
  const loop = [...items, ...items];
  return (
    <div className="techstrip" aria-label="Technologies I use">
      <div className="techstrip__track">
        {loop.map((t, i) => (
          <span className="techstrip__item" key={i} aria-hidden={i >= items.length}>
            <span className="techstrip__dot" />{t}
          </span>
        ))}
      </div>
    </div>
  );
}
