# Skill to Work

How long can you give? Pull the tape along the running track and see which of 156 skills would get you paid in India by then, for the schooling, money and likes you have.

- Each skill has its time, cost, pay, what the work is like, how to learn it, what proof employers want, job titles to search for, and what AI will do to it.
- “Start this” makes a plan of four legs (learn it, do it for real, make your proof, get the work) with dates and a week-by-week tick.
- A proof page shows your best work in one link. Everything on it sits inside the link, so nothing is uploaded.
- Paste a job message and see the signs of fraud. The text is read on the phone and sent nowhere.

## Where things are

- `data/index.json` and `data/skills.json`: the 156 skills, made by `tools/compile.py` from the first edition (Skill-2-Work). `public/s/`: the same details, one small file each, for the plan page.
- `data/roads.js`: seven ways to start. `data/places.js`: where to apply and learn.
- `lib/match.js`: which skills fit and in what order. `lib/check.js`: the fraud signs. `lib/plan.js`: the four legs.

Pay, fees and stipends are from August 2026. The first edition's tax notes were left out because the income tax law changed in April 2026.

## Run it

`npm install`, then `npm run dev`. On Vercel, set the Root Directory to `source/skills`.
