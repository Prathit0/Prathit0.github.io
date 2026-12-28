# Prathit's apps

| App | Address | Folder | What it is for |
|---|---|---|---|
| **NEEV** | https://neevlearn.vercel.app | `source/neev` | Learning. A check that finds the gap a few classes back, five questions a day to fill it, 162 chapters, English pronunciation, worksheets for teachers, 23 games, 69 technologies explained |
| **UPSC Saathi** | https://upscsaathi.vercel.app | `source/upsc-saathi` | The exam. The syllabus on one sheet, GS and CSAT tests with UPSC marking, when a guess pays, and India in 13 world rankings |
| **LifePad** | https://mylifepad.vercel.app | `source/lifepad` | Your day. One box that turns “chai 20” or “call the plumber tomorrow 5pm” into money or a task, shows what is safe to spend today, and starts a clock for “study for 45 minutes” |
| **CrowdPing** | https://crowdping.vercel.app | `source/crowdping` | Friends. Find them in a crowd, play 12 party games on one phone, split the bill with UPI codes |
| **Smart Kirana** | https://mysmartkirana.vercel.app | `source/kirana` | A shop's daybook. Say or type “रमेश 250 उधार”, make a UPI code for any bill, remind on WhatsApp, take orders on the shop's own page |
| **Traveller's Atlas** | https://travellers-atlas.vercel.app | `source/atlas` | Trips from Mumbai. Days, month and money in, places that fit out, then the visa and a checklist with dates |
| **Skill to Work** | https://skill-to-work.vercel.app | `source/skills` | Jobs. 156 skills by the time they take, a weekly plan, a proof page, and a check for fraud in a job message |
| **Dearly** | https://writedearly.vercel.app | `source/dearly` | Letters inside a link. They open on a date, with a secret word, or when someone misses home |
| **LicenceStack** | https://licencestack.vercel.app | `source/licences` | Restaurants in Mumbai. Every paper the place needs on one wall, with dates and photos |

## How a change goes live

Each app is its own project on Vercel. Change the code in `source/`, bring it into `main`, then choose **Redeploy** on the app's newest deployment in Vercel. It fetches the newest `main` and builds it.

Once GitHub is connected to that Vercel account, the projects can be linked to this repository, with the app's folder as **Root Directory**. Then every change to `main` goes live by itself. `vercel.json` in each folder adds the security headers.

## The copies on GitHub Pages

https://prathit0.github.io shows CrowdPing, and `/neev/`, `/lifepad/` and `/upsc-saathi/` show three others. Those are built files: run `./build.sh` (or `./build.sh neev`), then commit both. The Vercel addresses are the main ones, and the copies tell search engines so.

## Good to know

- Nothing needs a secret key. Everything a person types stays in their own browser. The one exception is CrowdPing's check-ins, which pass through a Supabase function (`backend/`) that shows only the last 12 hours.
- What people save belongs to one address. Someone who used an app on GitHub Pages starts fresh on the Vercel address, unless they move a backup file (LifePad and UPSC Saathi have one).
- This repository is public, so everything in it can be read, the travel guides and the skills list included. The two apps ask AI crawlers to stay out, but that is a request and not a lock. Don't add a book here that should stay protected.
- Prices, pay and visa rules carry the date they were checked. LicenceStack's rules were read again on 29 December 2026. Look at them again every few months.
- The branches that start with `old/` are full copies, with history, of the projects from the earlier GitHub account, Prathit-Mukesh. NihonGo is inside `old/mayabazaar-and-nihongo` at commit 97079d8, and Box Office Atlas is inside `old/akshar-gyan-and-box-office` at commit f031a45.
