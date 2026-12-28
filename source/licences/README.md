# LicenceStack

Every paper a food business in Mumbai needs, on one wall. Seven questions decide which frames hang there. A missing paper is a pale patch with a nail.

- Each paper says who gives it, what to keep ready and where the rule was read, with the date. Rules that were not re-read are marked “Confirm it with the office”, and two where sources disagree are marked “Ask first”.
- Add a photo, the number and the date. The wall puts the late ones first, and a calendar file warns 30 days, 7 days and 1 day before.
- “An inspector is here” shows every paper full screen, one after the other.
- Photos and dates stay in this phone’s own database. “Save a copy” makes one file for a new phone.

## The rules

`data/papers.js` holds the list. The first edition’s 34 entries were marked as sample data that must be verified, and several were out of date (the FSSAI limits and validity changed on 1 April 2026, and Shops Act registration changed in October 2025 and April 2026). So this list was written again from sources read on 29 December 2026. Look at it again every few months.

The first edition’s phone number and contact form were left out.

## Run it

`npm install`, then `npm run dev`. On Vercel, set the Root Directory to `source/licences`.
