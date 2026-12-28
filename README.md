# Prathit's apps

| App | Folder | What it is for |
|---|---|---|
| **NEEV** | `source/neev` | Learning. A check that finds the gap a few classes back, five questions a day to fill it, 162 chapters, English pronunciation, worksheets for teachers, 23 games, 69 technologies explained |
| **LifePad** | `source/lifepad` | Your day. One box that turns “chai 20” or “call the plumber tomorrow 5pm” into money or a task, shows what is safe to spend today, and starts a clock for “study for 45 minutes” |
| **UPSC Saathi** | `source/upsc-saathi` | The exam. The syllabus on one sheet, GS and CSAT tests with UPSC marking, when a guess pays, and India in 13 world rankings |
| **CrowdPing** | `source/crowdping` | Friends. Find them in a crowd, play 12 party games on one phone, split the bill with UPI codes |

## Put an app on Vercel

1. In Vercel, choose **Add New, Project** and import this repository.
2. Next to **Root Directory**, choose **Edit** and pick the app's folder from the table.
3. Choose **Deploy**. There is nothing else to fill in.

Do that once for each app. After that, every change to `main` updates them by itself. `vercel.json` in each folder adds the security headers.

## The copies on GitHub Pages

https://prathit0.github.io shows CrowdPing, and `/neev/`, `/lifepad/` and `/upsc-saathi/` show the others. Those are built files: change the code in `source/`, run `./build.sh` (or `./build.sh neev`), then commit both.

## Good to know

- Nothing needs a secret key. Everything a person types stays in their own browser. The one exception is CrowdPing's check-ins, which pass through a Supabase function (`backend/`) that shows only the last 12 hours.
- What people save belongs to one address. Someone who used an app on GitHub Pages starts fresh on the Vercel address, unless they move a backup file (LifePad and UPSC Saathi have one).
- The branches that start with `old/` are full copies, with history, of the projects from the earlier GitHub account, Prathit-Mukesh. NihonGo is inside `old/mayabazaar-and-nihongo` at commit 97079d8, and Box Office Atlas is inside `old/akshar-gyan-and-box-office` at commit f031a45.
