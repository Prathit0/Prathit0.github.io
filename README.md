# MayaBazaar 🛒

**Sab kuch order karo. Kuch nahi aayega.**

India's first "dopamine site" — a parody shopping super-app where you get the
complete online-ordering experience (browse → cart → pay → track) but no real
product ever arrives and no real money is ever charged. Every fake order counts
as money **saved**.

> MayaBazaar is a parody. No real products, payments, or deliveries.
> Not affiliated with any brand.

## Status — Phase 1 of 3 ✅

**Phase 1 (this build): Skeleton + Catalog**
- Next.js 14 Pages Router, React 18, Tailwind via CDN, zero backend, zero API keys
- Procedural catalog engine (`lib/catalog.js`) with deterministic seeded RNG:
  - 🛍️ Maya Mall — 4,000 SKUs across 10 categories
  - 🍽️ Maya Eats — 150 restaurants, ~3,300 dishes
  - ⚡ Maya Instant — 1,080 SKUs across 12 aisles
- Real product photos: keyword + seed-locked images (no API keys, deterministic
  per product) with emoji-gradient tiles as instant placeholder + offline fallback
- Browsable home pages, category/aisle/restaurant pages, working carts with
  localStorage persistence (`maya_v1`, versioned + migration-safe)

**Phase 2 (next):** product pages, search, checkout, MayaPay UPI parody,
order creation, live rider tracking.

**Phase 3:** savings dashboard, wishlist page, share card, PWA manifest,
first-visit modal, full GitHub-web-UI + Vercel deploy guide in this README.

## Deploy (quick version)

Upload all files to GitHub via the web UI (use the filename field with `/` for
nested paths, e.g. `pages/mall/index.js`), then import the repo on Vercel Hobby.
No environment variables, no build settings needed — defaults work.
