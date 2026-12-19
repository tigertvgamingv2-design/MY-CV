# Blake Shepherd — Interactive CV

React (Vite) frontend + Node.js (Express) API.

**🚀 [NOW HOSTED ON GITHUB! Click here to view →](https://tigertvgamingv2-design.github.io/MY-CV/)**

📖 [Setup & Deployment Guide →](./DEPLOYMENT-COMPLETE.md) | 📚 [Hosting Options →](./HOSTING-GUIDE.md) | 🔄 [Project Management →](./SETUP-COMPLETE.md)

## Run it

```bash
npm run install:all   # first time only
npm run dev           # dev mode with hot reload → http://localhost:5173
```

Production:

```bash
npm run build
npm start             # → http://localhost:3001
```

## One-file start (Pterodactyl or any host)

```bash
node index.js
```

`index.js` installs dependencies, builds the site if needed, then starts the server.
On later starts it skips anything already done, so restarts are fast.

**Pterodactyl setup**
1. Create a server with a **Node.js** egg (Node 18 or newer).
2. Upload `cv-pterodactyl.zip` in the File Manager and **Unarchive** it into the server root.
3. On the **Startup** tab, set the main file (`JS_FILE` / "Main file") to `index.js`.
4. Start the server. It listens on your allocation's port automatically (`SERVER_PORT`).
5. Visit `http://<your-node-ip>:<port>`.

Options (Startup variables or environment): `FORCE_BUILD=1` always rebuilds, `SKIP_BUILD=1` never builds.
After you edit files in `client/src`, just restart and it rebuilds automatically.

## Two versions

| Address | Version |
|---|---|
| `/` | Software developer |
| `/cafe` | Café and kitchen (no projects or GitHub link) |

Neither page links to the other, so send each employer the one that fits.
**Download PDF** on each page makes a 2-page A4 CV for that version.

## Edit your CV

All content is in `server/data/cv.json`. Save it and refresh; no restart needed.
Jobs, projects, skills and education are shared. The `versions` block at the end sets each
version's headline, summary, stats and achievements, and which jobs and skills it shows.

## Live demo

`/#demo` opens the kitchen display demo directly: the self-order kiosk next to the kitchen screen, with
a made-up menu. It runs entirely in the visitor's browser (`client/src/demo/hub.js` stands in for the
server), so visitors never see each other's orders and nothing is saved.

The pages in `client/public/demo` are made from `kitchen-display/`, the working copy of that project.
After changing it or the menu in `client/src/demo/menu.js`, run `node scripts/build-demo.mjs` and restart.

## Discord alerts

1. In Discord: channel settings > Integrations > Webhooks > New Webhook > Copy Webhook URL.
2. Copy `server/.env.example` to `server/.env` and paste the URL after `DISCORD_WEBHOOK_URL=`.
3. Restart. The console should say `Discord alerts: on`.

Keep the URL private and never commit `server/.env`. Messages are also saved to
`server/data/messages.json`, so nothing is lost if Discord is down.

## Features

- Dark and light theme (remembers your choice)
- **Download PDF** button, with a print stylesheet that turns the site into a clean A4 CV
- Live, playable demo of the kitchen display
- Projects linked to GitHub, and an experience timeline you can filter
- Contact form (`POST /api/contact`) with validation, rate limiting and a spam honeypot.
  Messages are saved to `server/data/messages.json`.
- Works on mobile, respects reduced-motion settings
