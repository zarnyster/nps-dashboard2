# NPS Dashboard

Analytics dashboard for NPS (Net Promoter Score) tracking across reference systems.

## Features

- **Overall NPS View** — KPI cards, score distribution, period comparison
- **System Dynamics** — Monthly NPS trends for 34 systems
- **Positive Categories** — What users praise, trend analysis
- **Negative Categories** — What users criticize, ML-powered classification
- **Reviews Catalog** — 23,000+ reviews with filters and search

## Stack

React + TypeScript + Vite + Tailwind CSS + shadcn/ui + Recharts

## Deployment

### Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `nps-dashboard`
3. Visibility: **Public**
4. Do NOT initialize with README
5. Click **Create repository**

### Step 2: Push Code

```bash
cd /path/to/nps-dashboard

git init
git add .
git commit -m "Initial commit"

git remote add origin https://github.com/YOUR_USERNAME/nps-dashboard.git
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Open your repository on GitHub
2. Go to **Settings → Pages**
3. **Source**: Select "GitHub Actions"
4. The workflow will run automatically

### Step 4: Done

Your dashboard will be live at:
`https://YOUR_USERNAME.github.io/nps-dashboard/`

## Local Development

```bash
npm install
npm run dev
```

Build for production:
```bash
npm run build
```

## Updating Data

To update the dashboard with new NPS data:

1. Replace files in `public/data/`:
   - `dashboard_data.json` — main metrics
   - `trends_data.json` — trend keywords
   - `reviews.json` — review catalog
   - `reviews_meta.json` — review metadata

2. Commit and push:
```bash
git add public/data/
git commit -m "Update NPS data"
git push
```

GitHub Actions will automatically rebuild and redeploy.
