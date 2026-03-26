# House Party Fun — Launch Guide

## Your Project Files

```
house-party-fun/
├── .gitignore
├── jsconfig.json
├── next.config.js
├── package.json
├── app/
│   ├── layout.js          (root layout with SEO metadata)
│   ├── page.js            (homepage entry point)
│   └── HousePartyFun.js   (main app — all 80 games + toolkit)
└── public/
    ├── favicon.svg
    ├── manifest.json       (PWA support)
    └── robots.txt
```

---

## Step-by-Step: GitHub + Vercel Launch

### STEP 1 — Create GitHub Repository

1. Go to **github.com** → click the **+** icon (top-right) → **New repository**
2. Repository name: `house-party-fun`
3. Set it to **Public** (required for free Vercel)
4. Check **"Add a README file"**
5. Click **Create repository**

---

### STEP 2 — Upload All Files

You'll upload files one at a time using GitHub's browser editor (the pencil icon method you're familiar with).

**Upload order — do these one by one:**

#### 2a. Create `package.json`
1. In your repo, click **Add file** → **Create new file**
2. Name it: `package.json`
3. Paste the entire contents of the `package.json` file
4. Click **Commit changes**

#### 2b. Create `next.config.js`
1. Click **Add file** → **Create new file**
2. Name it: `next.config.js`
3. Paste the contents
4. Commit

#### 2c. Create `jsconfig.json`
1. Click **Add file** → **Create new file**
2. Name it: `jsconfig.json`
3. Paste the contents
4. Commit

#### 2d. Create `.gitignore`
1. Click **Add file** → **Create new file**
2. Name it: `.gitignore`
3. Paste the contents
4. Commit

#### 2e. Create `app/layout.js`
1. Click **Add file** → **Create new file**
2. Name it: `app/layout.js` (typing the `/` automatically creates the folder)
3. Paste the contents
4. Commit

#### 2f. Create `app/page.js`
1. Click **Add file** → **Create new file**
2. Name it: `app/page.js`
3. Paste the contents
4. Commit

#### 2g. Create `app/HousePartyFun.js` (THE BIG ONE)
1. Click **Add file** → **Create new file**
2. Name it: `app/HousePartyFun.js`
3. Paste the ENTIRE contents of the main component file
4. Commit

#### 2h. Create `public/manifest.json`
1. Click **Add file** → **Create new file**
2. Name it: `public/manifest.json`
3. Paste the contents
4. Commit

#### 2i. Create `public/robots.txt`
1. Click **Add file** → **Create new file**
2. Name it: `public/robots.txt`
3. Paste the contents
4. Commit

#### 2j. Upload `public/favicon.svg`
1. Navigate into the `public/` folder
2. Click **Add file** → **Upload files**
3. Upload the `favicon.svg` file
4. Commit

---

### STEP 3 — Deploy on Vercel

1. Go to **vercel.com** and sign in with your GitHub account
2. Click **"Add New..."** → **"Project"**
3. Find **house-party-fun** in the list → click **Import**
4. Vercel auto-detects Next.js — leave all settings as default
5. Click **Deploy**
6. Wait 1-2 minutes for the build to complete
7. Your site is LIVE at: `house-party-fun.vercel.app`

---

### STEP 4 — Custom Domain (Optional)

If you buy a domain like `housepartyfun.com`:

1. In Vercel dashboard → your project → **Settings** → **Domains**
2. Add your domain name
3. Vercel gives you DNS records to add
4. Go to your GoDaddy DNS settings
5. Add the records Vercel provides (usually an A record and CNAME)
6. Wait 5-30 minutes for DNS propagation
7. Done — your custom domain is live with free SSL

---

## Troubleshooting

### "Module not found" error on Vercel
- Double-check that `app/HousePartyFun.js` starts with `"use client";` on the very first line
- Make sure `app/page.js` imports from `./HousePartyFun` (not `@/app/HousePartyFun`)

### Build fails with "React not found"
- Check `package.json` has `react` and `react-dom` in dependencies
- Vercel runs `npm install` automatically — just make sure the file is correct

### Blank page after deploy
- Open browser console (F12) and check for errors
- Most common cause: missing `"use client"` directive

### Large file upload fails on GitHub
- `HousePartyFun.js` is ~144KB — GitHub handles this fine
- If copy-paste fails, try the Upload Files option instead of Create File

---

## What's Included

- 80 party games (50 Family + 30 Adult 18+)
- Full game detail pages with rules, variations, scoring
- Search + 14 filter tags + category browsing
- Party Toolkit: timer, scoreboard, spinner, card drawer, team creator, notepad
- Party Plan builder
- Favorites system
- Dark/light mode
- Age gate for 18+ section
- All data saved in localStorage
- PWA-ready manifest
- SEO metadata + Open Graph tags
- Mobile-first responsive design

---

## Future Scaling Ideas

1. **Add more games**: Just add objects to the `GAMES_DB` array following the same schema
2. **Move to Supabase**: Replace localStorage calls with Supabase client
3. **Add auth**: Use Supabase Auth for user accounts
4. **Monetization**: Add ad placements, premium game packs, printable PDFs
5. **PWA icons**: Generate 192x192 and 512x512 PNG icons and add to `/public/`
6. **Analytics**: Add Plausible or Simple Analytics script to `layout.js`
