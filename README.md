# Sonder — a stranger who'll listen

Anonymous, one-tap **voice-only** calls between strangers. No video, no text, no profiles, nothing recorded. Built for people who need to say something out loud to a real human.

## How it works

- **Random matching** — tap "Start talking" and you're paired with another waiting stranger over a WebRTC audio call.
- **Warmth points (✦)** — if a call lasts past **1 minute**, *both* people earn **+10 warmth**, then **+2 per extra minute** (capped at +30/call). Awards are verified by the server timer, not the client.
- **Priority** — the waiting queue is sorted by warmth. Better conversationalists get matched first (and with each other).
- **Visible trust** — during a call you see the stranger's warmth: "A stranger with ✦47 warmth".
- **Local storage** — your device tag (a random ID), warmth, call count, and minutes talked are saved in the browser's localStorage. Nothing lives on the server between restarts.
- **Safety** — 18+ guidelines gate, one-tap Report (ends the call instantly; 3 reports = 10-minute cooldown for that device), and a crisis-resources link in the footer.

## Run it locally

```bash
npm install
npm start          # → http://localhost:3000
```

Open **two tabs** (or two devices on the same network) and press *Start talking* in both — they'll be matched. Note: two tabs on the *same device* are deliberately never paired with each other, so use one normal + one incognito window, or two devices, to test.

```bash
npm test           # automated matchmaking/points/signaling test
```

## Deploy (needed for real strangers to find each other)

Random matching requires this small Node server — a static HTML page alone can't discover other visitors. Any free Node host works:

1. Push this folder to GitHub.
2. On **Render.com** (or Railway/Fly.io): New → Web Service → connect the repo.
3. Build command `npm install`, start command `npm start`. Done — Render gives you HTTPS, which browsers require for microphone access.

### Reliability on strict networks (TURN)

STUN (included, free via Google) connects most callers directly. Callers behind strict corporate/carrier NATs need a **TURN** relay. Add one in `public/index.html` → `RTC_CONFIG`, e.g. a free tier from [metered.ca/tools/openrelay](https://www.metered.ca/tools/openrelay/) or self-hosted [coturn](https://github.com/coturn/coturn).

## Configuration (env vars)

| Var | Default | Meaning |
|---|---|---|
| `PORT` | 3000 | Server port |
| `MIN_CALL_MS` | 60000 | Call length before first award |
| `POINTS_FIRST` | 10 | First milestone award |
| `EXTRA_MS` | 60000 | Interval for extra awards |
| `POINTS_EXTRA` | 2 | Extra award amount |
| `POINTS_CAP` | 30 | Max warmth per call |

## Honest limitations & next steps

- **localStorage is user-editable**, so warmth can be spoofed by a determined user. The server already verifies call *durations*; for production, also persist warmth server-side (keyed by device ID) and treat the client value as display-only.
- Reports/cooldowns are in-memory (reset on server restart) — move to Redis/SQLite for persistence.
- Consider: language matching, "listener / venter" mode toggle, PWA install, and voice-activity moderation.

## Stack

Node + Express + Socket.IO (matchmaking & signaling) · vanilla JS + WebRTC (calls) · zero database.
