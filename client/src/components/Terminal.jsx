import { useEffect, useMemo, useRef, useState } from 'react';
import { ACCENTS, useApp } from '../context.jsx';

const INTRO = 'whoami';

/**
 * A small interactive shell. Visitors can type commands (try `help`)
 * to explore the CV: history with ↑/↓, Tab to autocomplete.
 */
export default function Terminal() {
  const app = useApp();
  const { cv } = app;
  const [lines, setLines] = useState([]);
  const [input, setInput] = useState('');
  const [typed, setTyped] = useState(0); // intro typing progress
  const [history, setHistory] = useState([]);
  const [hIndex, setHIndex] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const ready = typed > INTRO.length;

  const commands = useMemo(() => {
    const devSkills = cv.skills.find((s) => s.group === 'Development')?.items || [];
    const out = (...xs) => xs;
    return {
      help: {
        desc: 'list available commands',
        run: () => out(
          ...Object.entries(commandsRef.current).filter(([, c]) => !c.hidden).map(([k, c]) => [
            ['c-accent', k.padEnd(12)], ['', c.desc],
          ])
        ),
      },
      whoami: {
        desc: 'who is Blake?',
        run: () => out([['c-accent', 'blake'], ['', ` — ${cv.headline.toLowerCase().replace(/ · /g, ' · ')}`]], [['c-muted', `📍 ${cv.location}`]]),
      },
      about: { desc: 'short summary', run: () => out([['', cv.summary]]) },
      projects: {
        desc: 'list projects (open <n> to view one)',
        run: () => out(
          ...cv.projects.map((p, i) => [['c-muted', `${i + 1}. `], ['c-accent', p.name.padEnd(22)], ['', p.lang]]),
          [['c-muted', 'tip: type "open 1" to view details']]
        ),
      },
      open: {
        desc: 'open project <n>',
        run: (args) => {
          const p = cv.projects[Number(args[0]) - 1];
          if (!p) return out([['c-red', `usage: open <1-${cv.projects.length}>`]]);
          app.openProject(p);
          return out([['c-green', `opening ${p.name}…`]]);
        },
      },
      skills: { desc: 'development skills', run: () => out(...devSkills.map((s) => [['c-green', '✔ '], ['', s]])) },
      experience: {
        desc: 'career history',
        run: () => out(...cv.experience.filter((j) => !j.minor).map((j) => [
          ['c-accent', j.role], ['', ` @ ${j.company} `], ['c-muted', `(${j.period})`],
        ])),
      },
      contact: {
        desc: 'how to reach me',
        run: () => { app.goTo('contact'); return out([['', `✉  ${cv.email}`]], [['', `☎  ${cv.phone}`]]); },
      },
      github: {
        desc: 'open my GitHub',
        run: () => { window.open(cv.github, '_blank', 'noopener'); return out([['c-green', `opening ${cv.github}`]]); },
      },
      theme: {
        desc: 'toggle light/dark mode',
        run: () => { app.toggleTheme(); return out([['c-green', 'theme switched']]); },
      },
      accent: {
        desc: `change colour (${Object.keys(ACCENTS).join(', ')})`,
        run: (args) => {
          if (!ACCENTS[args[0]]) return out([['c-red', `usage: accent <${Object.keys(ACCENTS).join('|')}>`]]);
          app.setAccent(args[0]);
          return out([['c-green', `accent set to ${args[0]}`]]);
        },
      },
      hire: {
        desc: '🚀 the best command',
        run: () => {
          app.toast('Great choice! Taking you to contact…', '🎉');
          setTimeout(() => app.goTo('contact'), 600);
          return out([['c-green', '✔ excellent decision. redirecting to contact form…']]);
        },
      },
      clear: { desc: 'clear the screen', run: () => 'CLEAR' },
      sudo: { hidden: true, run: () => out([['c-red', 'nice try 😄 — permission denied']]) },
      ls: { hidden: true, run: () => out([['', 'projects/  skills.txt  experience.log  contact.md']]) },
      date: { hidden: true, run: () => out([['', new Date().toString()]]) },
      echo: { hidden: true, run: (args) => out([['', args.join(' ')]]) },
    };
  }, [cv, app]);
  const commandsRef = useRef(commands);
  commandsRef.current = commands;

  const exec = (raw) => {
    const text = raw.trim();
    const [name, ...args] = text.split(/\s+/);
    const cmd = commands[name?.toLowerCase()];
    const result = !text ? [] : cmd ? cmd.run(args) : [[['c-red', `command not found: ${name}`], ['c-muted', ' — try "help"']]];
    if (result === 'CLEAR') return setLines([]);
    setLines((l) => [...l, { cmd: text }, ...result.map((parts) => ({ parts }))]);
  };

  // Type the intro command, then run it.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typed > INTRO.length) return;
    if (typed === INTRO.length) {
      const t = setTimeout(() => { exec(INTRO); setLines((l) => [...l, { parts: [['c-muted', 'type "help" to explore ↓']] }]); setTyped(typed + 1); }, reduce ? 0 : 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped(typed + 1), reduce ? 0 : 90);
    return () => clearTimeout(t);
  }, [typed]);

  // Keep the newest line visible (scroll inside the terminal, not the page).
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, typed]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      exec(input);
      if (input.trim()) setHistory((h) => [input, ...h].slice(0, 50));
      setInput('');
      setHIndex(-1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const i = Math.min(hIndex + 1, history.length - 1);
      if (history[i] !== undefined) { setHIndex(i); setInput(history[i]); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = hIndex - 1;
      setHIndex(Math.max(i, -1));
      setInput(i >= 0 ? history[i] : '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = Object.keys(commands).filter((k) => !commands[k].hidden && k.startsWith(input.toLowerCase()));
      if (match.length === 1) setInput(match[0] + ' ');
      else if (match.length > 1) setLines((l) => [...l, { cmd: input }, { parts: [['c-muted', match.join('   ')]] }]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="terminal" onClick={() => ready && inputRef.current?.focus({ preventScroll: true })}>
      <div className="terminal__bar">
        <span /><span /><span />
        <em>blake@cv: ~ — interactive</em>
      </div>
      <div className="terminal__body" ref={bodyRef}>
        {!ready && (
          <div><span className="c-prompt">❯ </span>{INTRO.slice(0, typed)}<span className="caret" /></div>
        )}
        {lines.map((l, i) =>
          l.cmd !== undefined ? (
            <div key={i} className="term-cmd"><span className="c-prompt">❯ </span>{l.cmd}</div>
          ) : (
            <div key={i} className="term-out">
              {l.parts.map(([cls, txt], j) => <span key={j} className={cls}>{txt}</span>)}
            </div>
          )
        )}
        {ready && (
          <label className="term-input">
            <span className="c-prompt">❯ </span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck="false"
              autoComplete="off"
              autoCapitalize="off"
              aria-label="Terminal command"
              placeholder="type help…"
            />
          </label>
        )}
      </div>
    </div>
  );
}
