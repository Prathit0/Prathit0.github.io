# 日本Go! — Japanese Learning App for Indian Learners

Learn Japanese from absolute zero to JLPT N3 in 6 months. Built for Hindi & English speakers with pronunciation audio on everything.

## Features
- 🔊 **Audio pronunciation** on every character, word, and sentence (Web Speech API)
- 🇮🇳 **Hindi + English** explanations throughout
- あ **Hiragana & Katakana** — learn row by row with Hindi equivalents
- ✍️ **Interactive quizzes** — test your kana knowledge
- 🎯 **First 10 survival words** with pronunciation tips
- 🙋 **Self-introduction builder** — type your name, get a full Japanese intro
- 🔢 **Numbers 1-10** with kanji
- 📐 **First grammar patterns** with Hindi comparisons
- 🗺️ **6-month study plan** — week by week, with daily time commitments

## Quick Deploy (5 minutes)

### Option A: GitHub Browser + Vercel (No coding needed)

1. Go to [github.com/new](https://github.com/new) and create a repo called `nihongo-app`
2. Upload ALL files from this folder to the repo (drag & drop)
3. Go to [vercel.com](https://vercel.com), sign in with GitHub
4. Click "Add New Project" → Import `nihongo-app`
5. Click "Deploy" — done! Your app is live.

### Option B: Command Line

```bash
# 1. Clone/create the repo
git init nihongo-app
cd nihongo-app

# 2. Copy all project files here, then:
npm install

# 3. Test locally
npm run dev
# Open http://localhost:3000

# 4. Push to GitHub
git add .
git commit -m "Initial commit - NihonGo app"
git remote add origin https://github.com/YOUR_USERNAME/nihongo-app.git
git push -u origin main

# 5. Deploy on Vercel
# Go to vercel.com → Import from GitHub → Deploy
```

## Tech Stack
- Next.js 14 (App Router)
- React 18
- TypeScript
- Web Speech API (pronunciation)
- Vercel (deployment)

## Project Structure
```
nihongo-app/
├── app/
│   ├── globals.css      # Global styles
│   ├── layout.tsx        # Root layout with metadata
│   └── page.tsx          # Complete app (all modules)
├── public/               # Static assets
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## License
MIT
