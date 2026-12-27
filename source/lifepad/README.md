# LifePad

One box for tasks, money and notes. It joins two older projects, LifePad and GlowOS.

- `lib/read.js` reads a line of English or Hinglish, or a bank message, and works out what it is. It never sends anything anywhere, and it refuses one-time codes, PINs and card numbers.
- `lib/store.js` keeps the data, repeats, budget and backups. `lib/old.js` brings over what every earlier version saved.
- `components/App.js` is the screen. `components/Tool.js` is the timer for the small daily things in `data/actions.js`.
- `data/holidays.js` runs to the end of 2027. Add the next year when the government publishes it.
- `public/sw.js` opens it without a signal, and catches text shared from other apps on Android once LifePad is installed.
