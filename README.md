# ⏱ Hourly Target Tracker

An **offline-first, no-login productivity tracker** that nudges you every hour to set a target and log the result of the previous hour — with category-wise and date-wise analytics, rewards, sleep hours, and hibernation mode.

**Live app:** `https://YOUR-PROJECT.vercel.app` *(replace after deploying)*

## ✨ Features
- 🔔 Hourly alarm with a fast check-in sheet (target → completion % → reason → category → next target)
- 😴 Sleep hours + hibernation/chill mode (2h / 4h / 8h / full day / custom)
- 🏷 Custom categories with colors & icons
- 📊 Dashboard + analytics: trend line, category bars, pie, calendar heat view, efficiency scores
- 🎁 Reward system (e.g., "one episode after 5 productive hours")
- 💾 100% local data (browser localStorage) — no server, no account, export/import as JSON & CSV
- 📱 Installable PWA — works fully offline after the first visit
- 🌗 Light/dark theme

## 🔒 Privacy
No backend, no analytics, no tracking. All data stays in your browser. Export a JSON backup from **Settings → Data** occasionally.

## 📁 Files
| File | Purpose |
|---|---|
| `index.html` | The entire app (HTML + CSS + JS, zero dependencies) |
| `manifest.webmanifest` | PWA metadata so it installs like a native app |
| `sw.js` | Service worker — caches the app for full offline use |
| `icon-192.png`, `icon-512.png` | App icons |

## 🚀 Run locally
Just open `index.html` in any browser. (The service worker only activates when served over HTTP/HTTPS.)

## 🌐 Deploy your own copy (free)
1. Fork or upload this repo to your GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Framework preset: **Other**. No build command, no output directory. Click **Deploy**.
4. Share your `*.vercel.app` link. On a phone: open the link → browser menu → **Add to Home Screen**.

## 🔄 Updating the app
Edit `index.html`, **bump the version in `sw.js`** (`htt-v1` → `htt-v2`), commit, and Vercel redeploys automatically. The version bump makes users' phones fetch the new build.

## ⚠️ Known browser limits
Alarms ring only while the app/tab is open (browsers pause background timers). Keep the installed app open during work hours.

## 📄 License
MIT — free to use, modify, and share.
