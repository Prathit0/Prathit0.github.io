# Dearly — Phase 2: the maker

Phase 1 shipped the recipient half. This adds the half that makes cards, and
removes the need for a backend entirely.

## What changed

A card no longer needs a server, a row, or an account. It leaves the site as
one of two downloads:

- **\`dearly-for-<name>.html\`** — the card itself. Six sheets, taps, the
  typewriter, the panel they rub clear, the photograph inlined as a data URL.
  Works offline forever. Send it as a document.
- **\`dearly-for-<name>.png\`** — the whole card drawn onto one tall image,
  1080 wide, height fitted to the content. Nothing to tap. Goes anywhere.

The link route still exists as a fallback (\`/c#<encoded>\`) for Instagram,
which carries no files of any kind in a message. The photograph is stripped
from the link — it is far too large for a URL.

## Create these files in GitHub, in this order

1. \`lib/stocks.ts\` — the four paper stocks
2. \`lib/card.ts\` — draft shape, escaping, serial, link encode/decode
3. \`lib/buildStandalone.ts\` — emits the self-contained HTML card
4. \`lib/buildImage.ts\` — draws the card onto a canvas and returns it
5. \`pages/make.tsx\` — the eight-step wizard

Both generators are browser-only (they touch \`document\` and \`canvas\`), so
they must not be imported into anything that renders on the server. The
wizard is a client page and only calls them from event handlers, which is
why no dynamic import is needed.

## Still to do

The six viewer components from Phase 1 (\`components/blocks/*.tsx\`) are
still in the original warm-paper styling — Fraunces, Caveat, the cream
ground. The downloaded card and the wizard are in the Industry blueprint
language. Port those six to match, or drop them: the generated HTML file is
now the real viewer, and \`/demo\` is only a showroom.

## Photograph

The wizard crops to a centre square and re-encodes at WebP q=0.85, capped at
1400px. A card with a photo lands around 200–400 KB.

## Phone checklist

- [ ] Wizard is usable one-handed; every control clears 44px
- [ ] Choosing a photo from the camera roll crops square without stretching
- [ ] **iOS Safari:** the downloaded HTML opens — WhatsApp may need
      Share → open in Safari rather than opening inline
- [ ] The downloaded card's envelope flap rotates in 3D (the \`preserve-3d\`
      check — no ancestor inside the 3D subtree hides overflow)
- [ ] Scratch responds to a finger and the page does not scroll while rubbing
- [ ] The PNG opens at 1080 wide with the content vertically centred
- [ ] All four stocks export distinctly in both formats
- [ ] Reduce Motion on: the downloaded card is still completable end to end
