# Smart Kirana

दुकान का हिसाब, बोलकर या लिखकर। A daybook for small shops, in Hindi and English.

- **One box.** Type or say "रमेश ढाई सौ उधार", "ramesh ne 500 diye", "गुप्ता से 8000 का माल, 5000 दिए" or "45+30+12". It works out what happened and who it was with.
- **UPI code with the amount in it** for each bill, and a payment link inside each WhatsApp reminder.
- **Khata** for every customer and supplier, with how many days the money has been waiting.
- **Match the drawer** by counting notes, and find what was not written down.
- **The shop's own page** in a link: customers pick items at home, and the order comes back on WhatsApp ready to paste in as a bill.
- No login, no server, works without internet. The book is on the phone only, so there is a copy to send yourself.

`lib/num.js` reads Hindi numbers, `lib/read.js` reads a sentence, `lib/book.js` keeps the accounts, `lib/db.js` saves one record a day in the phone's database, `lib/link.js` packs a page into a link, `lib/qr.js` draws the codes.

Run `npm install`, then `npm run dev`. On Vercel, set the Root Directory to `source/kirana`.
