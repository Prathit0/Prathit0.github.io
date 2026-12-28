# CrowdPing

Find, play and split with friends. Everything works without a network after the first visit.

- **Find** (`public/index.html`) is one plain file, so it opens even on a jammed network. Check-ins are about 200 bytes and retry on their own. **Text crew** sends the same check-in as an SMS. There is a crew radar, a QR invite, a pinned meeting spot, a screen beacon, a compass and a Bluetooth finder (Android Chrome).
- **Play** (`app/play`, `components/Games.js`) has 12 games the phone runs, and the rules of 80 more in `data/games.js`.
- **Split** (`components/Split.js`, `lib/split.js`) reads “pizza 1200 riya”, works in whole paise, finds the fewest payments that settle everything, and draws a UPI code for each one (`lib/qr.js`). “Send to the group” puts the whole split inside the link, after the `#`, so it never reaches a server.
- Names typed in one room are offered in the others (`lib/people.js`).
- `finish.mjs` runs after the build. It tells the offline worker (`public/sw.js`) which files to keep.
- The bar at the top is in two places, `public/index.html` and `components/Rooms.js`.

`backend/supabase-function/` holds the Supabase Edge Function `crowdping` (project `crowdping`, Mumbai). It keeps only each person's latest check-in for a crew. It is public on purpose, because friends don't sign in: anyone with a crew's code can read that crew's check-ins. They stop showing after 12 hours.
