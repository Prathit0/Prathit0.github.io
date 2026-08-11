# 🚀 Launch Sonder — from zero to live URL

Everything is pre-configured. Launching is three steps; hardening is two more.

## Step 1 — Put the code on GitHub (~3 min)

Unzip the project, then from inside the `sonder` folder:

```bash
git init
git add .
git commit -m "Sonder v1"
```

Create an empty repo at github.com/new (name it `sonder`), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/sonder.git
git branch -M main
git push -u origin main
```

## Step 2 — Deploy on Render (~5 min, free)

1. Sign up at **render.com** with your GitHub account.
2. Dashboard → **New +** → **Blueprint** → select your `sonder` repo.
3. Render reads `render.yaml` automatically. When it asks for `TURN_URL` / `TURN_USER` / `TURN_PASS`, leave them **blank for now** and click **Apply**.
4. Wait ~2 min. You get a live HTTPS URL like `https://sonder.onrender.com`.

HTTPS matters: browsers only allow microphone access on secure origins, and Render provides it automatically.

## Step 3 — Smoke test (~2 min)

Open the URL on your phone **and** a friend's phone (or laptop). Both tap *Start talking* → you should hear each other, see the timer, and at 1:00 both get the "+10 ✦ warmth" toast. Try Next, End, Mute, and Report once each.

Two tabs on the *same* device are intentionally never paired — always test across two devices.

---

## Hardening before you share the link publicly

### A. Add a TURN relay (strongly recommended)

STUN alone connects most people, but callers on strict mobile-carrier or office NATs will fail without TURN. Free and quick:

1. Create a free account at **metered.ca** (Open Relay — 20 GB/month free) or self-host [coturn](https://github.com/coturn/coturn) on a cheap VPS.
2. Copy your TURN URL, username, and credential.
3. In Render → your service → **Environment**, set:
   - `TURN_URL` = `turn:YOUR.RELAY.HOST:80,turn:YOUR.RELAY.HOST:443?transport=tcp`
   - `TURN_USER` = your username
   - `TURN_PASS` = your credential
4. Save → Render redeploys. Clients pick it up automatically via the `/ice` endpoint — no code changes.

### B. Know the free-tier tradeoff

Render's free plan spins the server down after ~15 idle minutes; the next visitor waits ~50 s for cold start (and matching only works while it's awake). For a real launch, upgrade the service to **Starter ($7/mo)** for always-on, or deploy the included `Dockerfile` to Railway/Fly.io.

### C. Custom domain (optional)

Buy a domain, then Render → Settings → **Custom Domains** → add it → create the CNAME record it shows you. HTTPS is issued automatically.

---

## Day-one operations

- **Reports** — flagged devices get a 10-min cooldown after 3 reports. Counts are in-memory (reset on restart); watch Render → Logs to spot abuse patterns early.
- **Warmth integrity** — call durations are already server-verified, but the displayed points live in each user's localStorage and can be edited. Before scaling, persist warmth server-side keyed by device ID and treat the client copy as display-only.
- **Crisis link** — the footer points to findahelpline.com; if you focus on India, consider adding Tele-MANAS (14416) and iCall.
- **Seed the network** — a random-call app is empty until people overlap. Launch to one community at a time (a college, a subreddit, a WhatsApp group) at an announced hour so early users actually find each other.

That's it. Push, deploy, test with one friend — you're live.
