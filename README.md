# The Traveller's Atlas — Vol. I: The World Book

25 destinations, researched 2026 prices, budgets from Mumbai, and a month-by-month calendar.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | **Atlas LIVE** — vibe filters, sorting, 25 destination cards, month-by-month calendar |
| `contents.html` | Cover + full contents |
| `book.html` | The complete print edition, all chapters in one document (Ctrl/Cmd+P → Save as PDF) |
| `paris.html` … `queenstown.html` | The 25 individual chapters |
| `top-100-lifetime-trips.html` | The Top 100 Lifetime Trips bucket list |

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub.
2. Upload **everything inside this folder** to the repo root — including `_ds/`, `support.js`, `doc-page.js` and `.nojekyll`.
   `.nojekyll` is required: without it GitHub ignores the `_ds` folder because its name starts with an underscore, and every page loses its styling.
3. **Settings → Pages → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
4. Wait about a minute. Live at `https://<username>.github.io/<repo>/`

### Command line

```bash
cd site
git init
git add .
git commit -m "The Traveller's Atlas"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

## If you deploy on Vercel or Netlify instead

Point the project at this folder as the **root directory**, with no build command (it is a static site). Old `*.dc.html` links redirect automatically to the short names, and `404.html` handles anything else.

## Notes

- Photographs load from Wikimedia Commons (freely licensed) — viewers need an internet connection to see them.
- Prices researched August 2026; planning figures, not guarantees.
- Vol. II (The India Book) is not part of this build.
