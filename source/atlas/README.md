# Traveller’s Atlas

Say how many days you have, which month and how much money. The atlas shows which of 50 places fit from Mumbai (25 in India, 25 abroad), what each one costs, and what is just out of reach and why.

- Each place has a cost for your group and nights, the best months, the visa or permit, a day plan, what to bring home and the full guide.
- “Plan this trip” gives a checklist with dates counted back from the day you leave, a packing list, a calendar file and a share link.
- Nothing is sent anywhere. Choices and trips stay in the browser. It works offline once opened.

## Where things are

- `data/index.json`: one line for each place, with costs for two people. `data/places/`: the guides.
- `tools/`: the scripts that read the first edition of the guide and made the data. To correct a price, a month or a visa rule, change `tools/compile.py` or the JSON file itself.
- `lib/plan.js`: cost and matching. `lib/trip.js`: checklist, packing, calendar, share link. `lib/art.js`: the stickers.

Prices are from August 2026. Visa rules were checked on 29 December 2026.

## Run it

`npm install`, then `npm run dev`. On Vercel, set the Root Directory to `source/atlas`.
