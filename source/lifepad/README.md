# LifePad

Your day on one page, in two rooms. The Mirror gives you three small things a day for your body, skin, style, mind and voice, and each one lights a bulb. Organise holds tasks, money, notes, habits, reminders, lists and holidays. It joins two older projects, GlowOS and LifePad.

Live at https://prathit0.github.io/lifepad/

- `data/actions.js` holds every small action. Add new ones at the end of a list.
- `lib/plan.js` picks the day's three. They always fit the minutes the person chose.
- `components/Glow.js` is the Mirror, `components/Pad.js` is Organise.
- The public holidays are a list near the top of `Pad.js`. They run to the end of 2027; add the next year when the government publishes it.
- Everything is saved in the browser. Organise has a backup file that also opens backups from the old LifePad.
