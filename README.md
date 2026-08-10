# Dearly &mdash; Phase 1

Recipient experience only, running on one hardcoded demo card. No auth, no database, no
uploads, no dashboard.

Next.js 14 (Pages Router), Tailwind via the PostCSS build, framer-motion 11, relative
imports only, no browser storage.

## Create the files in GitHub in this order

1. `package.json`
2. `next.config.js`
3. `postcss.config.js`
4. `tailwind.config.js`
5. `tsconfig.json`
6. `styles/globals.css`
7. `lib/types.ts`
8. `lib/themes.ts`
9. `lib/demoCard.ts`
10. `components/Grain.tsx`
11. `components/Ambience.tsx`
12. `components/blocks/EnvelopeScreen.tsx`
13. `components/blocks/CoverScreen.tsx`
14. `components/blocks/MessageScreen.tsx`
15. `components/blocks/PolaroidScreen.tsx`
16. `components/blocks/ScratchScreen.tsx`
17. `components/blocks/OutroScreen.tsx`
18. `components/CardRenderer.tsx`
19. `components/CardShell.tsx`
20. `pages/_app.tsx`
21. `pages/_document.tsx`
22. `pages/index.tsx`
23. `pages/demo.tsx`
24. `public/photos/demo-1.jpg`

Vercel picks up the push and runs `npm run build`. Nothing to run locally.

## The demo photo

- Path: `public/photos/demo-1.jpg`
- Square, **1400 x 1400**
- JPEG at quality 82, or WebP if you prefer &mdash; **keep it under 180 KB**
- Anything wider than 1400px is wasted: the polaroid renders at ~276 CSS px, so 1400
  covers a 3x screen with room to spare
- Pick something with a clear subject and a bit of grain. The develop animation reads
  best when the photograph has a real focal point

## Routes

- `/` &mdash; holding page
- `/demo` &mdash; the six-screen card, `minimal` theme
- `/demo?theme=romantic`, `?theme=midnight`, `?theme=polaroid`

## Adding a block type later

One new component in `components/blocks/`, one new case in `CardRenderer.tsx`, one new
member of the `Block` union in `lib/types.ts`. Nothing else moves.

## Phone verification checklist

Open `/demo` on a real phone, not the simulator.

- [ ] Envelope paints before any photo loads &mdash; the first screen has zero images
- [ ] **iOS Safari:** the flap rotates back in 3D rather than flattening. This is the
      `preserve-3d` check &mdash; no ancestor inside the 3D subtree hides overflow
- [ ] Card slides out of the envelope, envelope lifts and fades, cover settles with a
      small overshoot
- [ ] Typewriter runs at a readable pace; tapping mid-type jumps to full text
- [ ] Photo develops from blur to sharp over ~2.6s with no layout shift
- [ ] Scratch responds to a finger, not just a mouse; page does not scroll while
      scratching; completes around 45% cleared; a short haptic fires on first contact
- [ ] All four themes via the query string render distinctly
- [ ] Settings &rarr; Accessibility &rarr; Reduce Motion on: every screen still reachable,
      scratch shows a **Reveal** button, message and photo appear instantly
- [ ] Tab through with a keyboard: focus ring is visible, Enter/Space advances
- [ ] Lighthouse mobile performance >= 90 on the deployed URL
- [ ] `view-source` on `/demo` shows `noindex,nofollow`

Then the only test that matters: send it to ten people and count how many react
without being asked.
