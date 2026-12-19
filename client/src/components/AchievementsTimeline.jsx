export default function AchievementsTimeline({ achievements }) {
  return (
    <section className="section achievements-timeline">
      <div className="container">
        <h2>Milestones & Achievements</h2>
        <div className="timeline">
          {achievements.map((item, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                {item.date && <span className="timeline-date">{item.date}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
