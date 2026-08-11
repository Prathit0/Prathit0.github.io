# The Traveller's Atlas

A two-volume travel guide website. 50 destination chapters, each covering the same fourteen sections:
must-see attractions, experiences, transport, traveller's secrets, food, shopping by budget,
photography, romance, weather & contingencies, the 25 mistakes tourists make, safety, digital kit,
budget from Mumbai, and a final scorecard.

## Structure

| File | What it is |
| --- | --- |
| `index.html` | **Vol. I — Atlas LIVE**: interactive picker for the 25 world destinations + 12-month calendar |
| `india.html` | **Vol. II — India LIVE**: interactive picker for the 25 India destinations + 12-month calendar |
| `contents.html` | Cover & full contents for both volumes |
| `top-100-lifetime-trips.html` | Back matter: the ranked lifetime list |
| 50 × `<destination>.html` | The chapters themselves |
| `atlas-skin.css` | Shared visual layer (gradients, cards, tables, full-colour photo treatment) |
| `_ds/` | Design-system stylesheets and bundles |
| `support.js`, `doc-page.js`, `image-slot.js` | Runtime components |
| `.nojekyll` | Tells GitHub Pages to serve `_ds/` (folders starting with `_`) |

## Deploying to GitHub Pages

1. Create a repository and upload **everything in this folder** to the repository root.
2. Repository → **Settings → Pages**.
3. Source: **Deploy from a branch**, Branch: `main`, Folder: `/ (root)`.
4. Save. The site publishes at `https://<username>.github.io/<repo>/`.

`.nojekyll` must be present or the `_ds/` folder will be ignored and the styling will break.

## Notes

- Photographs are loaded from Wikimedia Commons at runtime, so the site needs an internet connection.
  Each image carries a fallback chain and degrades to a gradient block if a source is unavailable.
- Prices throughout were researched in August 2026 and are planning figures, not quotes.
- Chapters are print-ready: use your browser's Print → Save as PDF on any chapter page.
