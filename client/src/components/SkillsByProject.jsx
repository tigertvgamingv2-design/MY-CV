import { LANG_COLORS } from './Projects';

export default function SkillsByProject({ projects }) {
  return (
    <section className="section skills-by-project">
      <div className="container">
        <div className="reveal">
          <h2>Skills by Project</h2>
          <div className="project-skills-grid">
            {projects.map((project) => (
              <div key={project.name} className="project-skill-card">
                <div className="card-header">
                  <h3>{project.name}</h3>
                  <span className="lang" style={{ background: LANG_COLORS[project.lang] }}>
                    {project.lang}
                  </span>
                </div>
                <div className="skills-list">
                  {project.tags.map((tag) => (
                    <span key={tag} className="skill-badge">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
