# GitHub Pages & Hosting Configuration Guide

## GitHub Pages Setup (Automatic)

Your repository is now ready for GitHub Pages hosting. To enable it:

### Steps to Enable GitHub Pages:

1. **Go to your repository settings:**
   - Navigate to: https://github.com/tigertvgamingv2-design/MY-CV/settings

2. **Enable GitHub Pages:**
   - Scroll to "Pages" section in the left sidebar
   - Under "Source", select branch: **main**
   - Under "Branch", select folder: **/client/dist** (for the built app)
   - Click "Save"

3. **Wait for deployment:**
   - GitHub will build and deploy automatically
   - Your site will be available at: `https://tigertvgamingv2-design.github.io/MY-CV/`

## Building for GitHub Pages

Before GitHub Pages can serve the site, you need to build the React app:

```bash
# Install dependencies
npm install:all

# Build the client
npm run build --prefix client
```

This creates the `client/dist` folder that GitHub Pages will serve.

## Alternative Hosting Options

### Vercel (Recommended for Full-Stack)

Vercel is perfect for hosting both the React frontend and Node.js backend:

1. **Sign up at:** https://vercel.com
2. **Import your repository:**
   - Connect your GitHub account
   - Select `tigertvgamingv2-design/MY-CV`
   - Vercel will auto-detect and configure

3. **Configure environment:**
   - Build Command: `npm install:all && npm run build`
   - Output Directory: `client/dist`
   - Root Directory: `.` (or leave blank)

4. **Deploy:**
   - Click "Deploy" and your site goes live

**Deployment URL:** `https://my-cv.vercel.app` (or custom domain)

### Netlify (GitHub Pages Alternative)

1. **Sign up at:** https://netlify.com
2. **Connect GitHub:**
   - Authorize Netlify
   - Select `tigertvgamingv2-design/MY-CV`

3. **Configure build settings:**
   - Build command: `npm install:all && npm run build`
   - Publish directory: `client/dist`

4. **Deploy:** Netlify will auto-deploy on every push

**Deployment URL:** Auto-generated subdomain

## Recommended Setup: Vercel + GitHub Pages

For best results:

1. **Use Vercel for primary hosting** (full-stack support)
2. **Use GitHub Pages as backup** (simple static hosting)

This gives you:
- ✅ Full API backend support (Vercel)
- ✅ Static fallback hosting (GitHub Pages)
- ✅ Auto-deployment on push
- ✅ Custom domain support

## Deployment Workflow

After making changes:

```bash
# 1. Update your code
# 2. Commit changes
git add .
git commit -m "Update CV content"

# 3. Push to GitHub
git push origin main

# 4. GitHub/Vercel/Netlify automatically deploys!
```

## Project Structure for Hosting

```
MY-CV/
├── client/              # React app (hosted)
│   ├── src/
│   ├── public/
│   ├── dist/           # Built output (served by GitHub Pages)
│   └── package.json
├── server/             # API backend (optional for Vercel)
│   ├── index.js
│   └── package.json
├── kitchen-display/    # Separate project (not hosted)
├── projects/           # Synced repos (not hosted)
└── package.json        # Root configuration
```

## Environment Variables

For Vercel/Netlify:

1. Create `.env.production` file:
```env
VITE_API_URL=https://your-api.com
# Add other production variables
```

2. Add to hosting platform:
   - Vercel: Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy → Environment

## Monitoring Deployments

### GitHub Pages
- View deployment: https://github.com/tigertvgamingv2-design/MY-CV/deployments
- Status: Check "Actions" tab for build logs

### Vercel
- Dashboard: https://vercel.com/dashboard
- View deployments and logs directly

### Netlify
- Dashboard: https://app.netlify.com
- Real-time build logs and deploy preview

## Custom Domain

To use your own domain (e.g., cv.yourdomain.com):

**GitHub Pages:**
1. Go to repository Settings → Pages
2. Under "Custom domain", enter your domain
3. Update your DNS records with CNAME pointing to `tigertvgamingv2-design.github.io`

**Vercel/Netlify:**
1. Project Settings → Domains
2. Add your domain
3. Follow DNS configuration instructions

## Troubleshooting

### Site not updating?
1. Check if `client/dist` folder exists and is not in `.gitignore`
2. Rebuild: `npm run build --prefix client`
3. Push changes: `git push origin main`

### API not working?
1. Ensure backend is properly configured
2. Set correct `VITE_API_URL` in environment
3. For GitHub Pages: Use proxy or serverless functions

### Build errors?
1. Run locally: `npm run dev` to test
2. Check deployment logs (Actions/Vercel/Netlify)
3. Verify all dependencies: `npm install:all`

## Next Steps

1. ✅ Commit code to GitHub (DONE)
2. ⏳ Build React app: `npm run build --prefix client`
3. ⏳ Enable GitHub Pages in repository settings
4. ⏳ (Optional) Deploy to Vercel/Netlify
5. ⏳ Configure custom domain if needed
6. ⏳ Set up monitoring/alerts

---

**Repository:** https://github.com/tigertvgamingv2-design/MY-CV  
**Default GitHub Pages URL:** https://tigertvgamingv2-design.github.io/MY-CV/
