# NEEV (नींव)

Find the gap a few classes back, then fill it. It takes in the older TechVerse and Ucharan Helper.

- `lib/skills.js` is the check and the daily five: nine skills, each with a running estimate of how far up the classes it holds. Missed questions come back after 1, 3, 7 and 21 days with new numbers.
- `lib/curriculum.js` lists the 162 chapters. `lib/generators.js` makes the questions and works out every answer. `lib/curated.js` holds the hand-written ones.
- `pages/sheets.js` and `lib/sheet.js` make worksheets. A four-letter code always gives the same paper.
- `app/speak` with `components/speak` and `lib/speak` is pronunciation. Its word lists are in `public/words`.
- `app/tech` is the 69 technologies. `pages/play.js` is the games.
