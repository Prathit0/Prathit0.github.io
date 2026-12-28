# Dearly

Write a letter on inland-blue paper. It travels inside a link, and the person it is for slits it open with a finger.

- One letter, or a bundle for different moments (“Open when you miss home”).
- Opens any time, not before a date, or only with a secret word. The word is a real lock (AES-256, with a key made from the word). The date is a promise: someone who knows computers could read the letter early, and the page says so.
- Your photo becomes an engraving on the stamp, small enough to ride inside the link.
- A line in lemon ink stays hidden until it is rubbed.
- They can write back, keep the letter as a picture, or print it.
- No account and no server for letters. Drafts and the list of sealed letters stay in the writer's browser.

## Where things are

`lib/letter.js` seals and opens, `lib/stamp.js` engraves the photo and draws the six stamps, `lib/picture.js` makes the keepsake picture. `components/Write.js` is the sheet, `components/Read.js` the reader, at `/l/#…`.

This is the third edition. The first two (cards with six screens and downloaded files) are in the branch `old/dearly`.

## Run it

`npm install`, then `npm run dev`. On Vercel, set the Root Directory to `source/dearly`.
