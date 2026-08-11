# GI India — Deep Research Report (Website)

A single-page static website presenting the full deep-research report on building **GI India** — India's GI discovery, authenticity & commerce infrastructure. Compiled 11 August 2026 from official sources (DPIIT registered-GI list, CGPDTM Annual Report 2024-25, PIB, APEDA, EPCH, Handloom Census) and verified reporting.

## What's in this repo

| File | Purpose |
|---|---|
| `index.html` | The complete website — fully self-contained (no external fonts, scripts, or CSS). Works offline; supports light & dark mode; mobile responsive. |
| `report.md` | The source report in Markdown (GitHub renders this natively too). |
| `.nojekyll` | Tells GitHub Pages to serve files as-is (skips the Jekyll build). |

## How to publish on GitHub Pages (free hosting)

### Option A — via the GitHub website (no git needed)

1. Sign in at [github.com](https://github.com) and click **New repository**.
2. Name it (e.g. `gi-india-report`), keep it **Public**, and click **Create repository**.
3. On the new repo page, click **uploading an existing file**, drag in `index.html`, `report.md`, `.nojekyll`, and `README.md`, then click **Commit changes**.
4. Go to **Settings → Pages** (left sidebar).
5. Under **Build and deployment → Source**, choose **Deploy from a branch**; set branch to `main` and folder to `/ (root)`, then **Save**.
6. Wait 1–2 minutes. Your site will be live at:
   `https://<your-username>.github.io/gi-india-report/`

### Option B — via the command line

```bash
cd gi-india-site
git init
git add .
git commit -m "GI India deep research report site"
git branch -M main
git remote add origin https://github.com/<your-username>/gi-india-report.git
git push -u origin main
```

Then enable Pages as in steps 4–6 above.

### Custom domain (optional)

In **Settings → Pages → Custom domain**, enter your domain (e.g. `report.giindia.in`) and add a CNAME record at your DNS provider pointing to `<your-username>.github.io`.

## Updating the site

Edit `index.html` directly (all styling is inline in the `<head>`), commit, and push — GitHub Pages redeploys automatically within a minute or two.

## Notes

- All figures in the report carry their as-of dates; claims that could not be verified are flagged rather than invented.
- The site uses system fonts and zero external dependencies, so it loads fast and works from any static host (Netlify, Vercel, S3) without changes.
