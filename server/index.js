import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CV_FILE = path.join(__dirname, 'data', 'cv.json');
const MESSAGES_FILE = path.join(__dirname, 'data', 'messages.json');
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');

// Optional settings file (server/.env). Values set in the hosting panel win over the file.
const ENV_FILE = path.join(__dirname, '.env');
if (existsSync(ENV_FILE)) {
  for (const line of readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
  }
}

const PORT = process.env.SERVER_PORT || process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0'; // listen on all interfaces (needed inside Docker/Pterodactyl)

const app = express();
app.use(express.json({ limit: '20kb' }));

// ---- CV data -------------------------------------------------------------
// Read from disk on each request so edits to cv.json show up without a restart.
// cv.json holds shared facts plus a "versions" block; each version picks and orders what it shows.
async function loadVersion(requested) {
  const { versions, ...base } = JSON.parse(await readFile(CV_FILE, 'utf8'));
  const version = Object.hasOwn(versions, requested) ? requested : 'developer';
  const { hide = [], experience, skills, ...own } = versions[version];
  const cv = { ...base, ...own, version };
  cv.experience = experience.map((c) => base.experience.find((j) => j.company === c)).filter(Boolean);
  cv.skills = skills.map((g) => base.skills.find((s) => s.group === g)).filter(Boolean);
  for (const key of hide) delete cv[key];
  return cv;
}

app.get('/api/cv', async (req, res) => {
  try {
    res.json(await loadVersion(String(req.query.version || '')));
  } catch (err) {
    console.error('Failed to load cv.json:', err.message);
    res.status(500).json({ error: 'Could not load CV data' });
  }
});

// ---- Live GitHub data for listed projects ---------------------------------
// Only repos named in cv.json are returned, so nothing else on the profile is exposed.
// Cached for an hour to stay well inside GitHub's unauthenticated rate limit.
let ghCache = { at: 0, data: null };
const GH_TTL = 60 * 60 * 1000;

app.get('/api/github', async (_req, res) => {
  try {
    if (ghCache.data && Date.now() - ghCache.at < GH_TTL) return res.json(ghCache.data);

    const cv = JSON.parse(await readFile(CV_FILE, 'utf8'));
    const user = (cv.github || '').split('/').filter(Boolean).pop();
    if (!user) return res.json({ repos: {} });

    const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100`, {
      headers: { 'User-Agent': 'cv-site', Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`GitHub responded ${r.status}`);
    const list = await r.json();

    const wanted = new Set((cv.projects || []).map((p) => p.repo).filter(Boolean));
    const repos = {};
    for (const repo of list) {
      if (!wanted.has(repo.name)) continue;
      repos[repo.name] = {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        updated: repo.pushed_at || repo.updated_at,
        created: repo.created_at,
        sizeKb: repo.size,
      };
    }
    ghCache = { at: Date.now(), data: { repos, fetchedAt: new Date().toISOString() } };
    res.json(ghCache.data);
  } catch (err) {
    console.error('GitHub fetch failed:', err.message);
    // Serve stale data if we have it; otherwise an empty set (the site works without it).
    res.json(ghCache.data || { repos: {} });
  }
});

// ---- Contact form ----------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const recent = new Map(); // ip -> [timestamps]
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

// Posts new messages to a Discord channel when DISCORD_WEBHOOK_URL is set.
// The URL is a secret: it stays on the server and is never logged.
const WEBHOOK = process.env.DISCORD_WEBHOOK_URL || '';
const WEBHOOK_OK = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+\/[\w-]+$/.test(WEBHOOK);
if (WEBHOOK && !WEBHOOK_OK) console.warn('DISCORD_WEBHOOK_URL does not look like a Discord webhook, so alerts are off.');
else console.log(`Discord alerts: ${WEBHOOK_OK ? 'on' : 'off (set DISCORD_WEBHOOK_URL to turn them on)'}`);

async function notifyDiscord({ name, email, message, version }) {
  if (!WEBHOOK_OK) return;
  try {
    const r = await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        username: 'CV website',
        allowed_mentions: { parse: [] }, // a visitor can't ping @everyone
        embeds: [{
          title: 'New message from your CV',
          description: message,
          color: 0x7c6dff,
          fields: [{ name: 'Name', value: name, inline: true }, { name: 'Email', value: email, inline: true }, { name: 'Sent from', value: `${version} CV`, inline: true }],
          timestamp: new Date().toISOString(),
        }],
      }),
    });
    if (!r.ok) console.error(`Discord alert failed (${r.status}). The message is still saved in messages.json.`);
  } catch (err) {
    console.error(`Discord alert failed (${err.name}). The message is still saved in messages.json.`);
  }
}

app.post('/api/contact', async (req, res) => {
  const { name = '', email = '', message = '', website = '', version = '' } = req.body || {};

  // Honeypot field: real users never fill it in.
  if (website) return res.json({ ok: true });

  const errors = {};
  if (!String(name).trim() || String(name).length > 100) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(String(email)) || String(email).length > 200) errors.email = 'Please enter a valid email.';
  if (String(message).trim().length < 10 || String(message).length > 3000)
    errors.message = 'Message should be between 10 and 3000 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

  if (rateLimited(req.ip)) {
    return res.status(429).json({ ok: false, errors: { form: 'Too many messages — please try again later.' } });
  }

  try {
    const list = existsSync(MESSAGES_FILE) ? JSON.parse(await readFile(MESSAGES_FILE, 'utf8')) : [];
    const entry = {
      name: String(name).trim(),
      email: String(email).trim(),
      message: String(message).trim(),
      version: version === 'cafe' ? 'cafe' : 'developer',
      receivedAt: new Date().toISOString(),
    };
    list.push(entry);
    await writeFile(MESSAGES_FILE, JSON.stringify(list, null, 2));
    console.log(`New message from ${String(name).trim()}`);
    res.json({ ok: true });
    notifyDiscord(entry); // after replying, so a slow Discord never holds up the visitor
  } catch (err) {
    console.error('Failed to save message:', err.message);
    res.status(500).json({ ok: false, errors: { form: 'Something went wrong. Please email me directly.' } });
  }
});

// ---- Serve the built React app in production ------------------------------
if (existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST, { index: false }));
  // Each version gets its own title and description, so shared links preview correctly.
  app.get('*', async (req, res) => {
    // Don't serve HTML for actual files (has an extension)
    if (path.extname(req.path)) {
      return res.status(404).send('Not found');
    }
    
    const html = await readFile(path.join(CLIENT_DIST, 'index.html'), 'utf8');
    try {
      const cv = await loadVersion(req.path.split('/')[1]);
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      res.type('html').send(html
        .replace(/<title>.*?<\/title>/, () => `<title>${esc(cv.pageTitle)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, (_m, start) => start + esc(cv.pageDescription)));
    } catch {
      res.type('html').send(html);
    }
  });
}

app.listen(PORT, HOST, () => console.log(`CV server running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`));
