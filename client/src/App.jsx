import { lazy, Suspense, useEffect, useState } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Experience from './components/Experience.jsx';
import Skills from './components/Skills.jsx';
import Education from './components/Education.jsx';
import Achievements from './components/Achievements.jsx';
import Projects from './components/Projects.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import Contact from './components/Contact.jsx';
import TechStrip from './components/TechStrip.jsx';
import PrintCV from './components/PrintCV.jsx';
import SkillsRadar from './components/SkillsRadar.jsx';
import AchievementsTimeline from './components/AchievementsTimeline.jsx';
import LiveChatbot from './components/LiveChatbot.jsx';
import SkillsByProject from './components/SkillsByProject.jsx';
import CodeSnippet from './components/CodeSnippet.jsx';
import ExperienceChart from './components/ExperienceChart.jsx';
import { AppProvider, useApp } from './context.jsx';
import { useReveal, useSpotlight } from './hooks.js';
import './styles/features.css';

export default function App() {
  const [cv, setCv] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const version = window.location.pathname.split('/')[1];
    // Try API first (for local development), fall back to static JSON file (for GitHub Pages)
    fetch(`/api/cv?version=${encodeURIComponent(version)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        document.title = data.pageTitle;
        setCv(data);
      })
      .catch(() => {
        // Fall back to static JSON file - use BASE_URL to handle subdirectory
        const cvPath = `${import.meta.env.BASE_URL}cv.json`;
        return fetch(cvPath)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then((data) => {
            document.title = data.pageTitle || 'Blake Shepherd - CV';
            setCv(data);
          });
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="state">
        <p>Couldn't load the CV ({error}). Is the server running?</p>
      </div>
    );
  }
  if (!cv) return <div className="state"><div className="spinner" aria-label="Loading" /></div>;

  return (
    <AppProvider cv={cv}>
      <Page />
    </AppProvider>
  );
}

const LiveDemo = lazy(() => import('./demo/LiveDemo.jsx'));

const SECTIONS = {
  projects: Projects, experience: Experience, skills: Skills,
  education: Education, achievements: Achievements, contact: Contact,
};

function Page() {
  const { cv, demoOpen } = useApp();
  useReveal(true);
  useSpotlight();
  const progress = useScrollProgress();

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <TechStrip />
        {cv.sections.map((id) => {
          const Section = SECTIONS[id];
          return <Section key={id} />;
        })}
        <section className="section section--alt reveal">
          <div className="container">
            <div className="features-grid">
              <SkillsRadar />
              <ExperienceChart experience={cv.experience} />
            </div>
          </div>
        </section>
        <CodeSnippet />
        <SkillsByProject projects={cv.projects} />
        <AchievementsTimeline achievements={cv.achievements} />
      </main>
      <Footer />
      <a href="#about" className={`to-top ${progress > 0.15 ? 'show' : ''}`} aria-label="Back to top">↑</a>
      {cv.projects && <ProjectModal />}
      {demoOpen && <Suspense fallback={null}><LiveDemo /></Suspense>}
      <CommandPalette />
      <PrintCV />
      <LiveChatbot />
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Blake Shepherd</span>
      <span className="muted">
        Built with <strong className="react-badge">⚛ React</strong> + <strong>Node.js</strong> · Press{' '}
        <kbd>Ctrl</kbd> <kbd>K</kbd> to explore
      </span>
    </footer>
  );
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return progress;
}
