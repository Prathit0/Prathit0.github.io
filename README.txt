LicenceStack — launch package
=============================

FILES
-----
index.html    The entire website. Single self-contained file: inline CSS, inline JS,
              inline SVG, no external fonts, scripts, images or CDN calls. Works
              offline by double-clicking it.
README.txt    This file (not needed on the server).

LicenceStack.dc.html + _ds/ + support.js are the editable design source used to
build index.html. They are NOT needed to run the site — deploy index.html alone.


HOW TO LAUNCH
-------------
Any static host. There is no build step and no server code.

  Netlify / Cloudflare Pages : drag index.html onto the dashboard.
  GitHub Pages               : commit index.html to the repo root, enable Pages.
  Own server / cPanel        : upload index.html to the web root as index.html.

Point the domain at it and the site is live.


CONTACT NUMBER
--------------
Mobile: 8107890381 — wired everywhere as +91 81078 90381.
  Header tel link, footer tel link, WhatsApp button, mobile floating button,
  every "Talk to us on WhatsApp" CTA, and the post-submission WhatsApp deep link.

To change it later, edit the two lines at the top of the <script> block in
index.html:

  var WA_NUMBER     = "918107890381";       // country code + number, digits only
  var PHONE_DISPLAY = "+91 81078 90381";    // as displayed

Also update the two hard-coded fallbacks in the markup (search for 81078 90381)
so the number is correct before JavaScript runs.


BEFORE YOU GO LIVE — three things this build cannot do for you
--------------------------------------------------------------
1. VERIFY THE REGULATORY DATA. The 34 licence entries in index.html are marked in
   the code as ILLUSTRATIVE SAMPLE DATA REQUIRING VERIFICATION. Authorities,
   statutes, fee ranges, timelines, validity periods and renewal windows are
   plausible placeholders, not verified figures. Each entry also has a "Source"
   affordance that currently points at the footer note — replace each with the
   real notification, rule or portal URL. Do not publish the Finder to the public
   until a compliance reviewer has signed off every row.

2. WIRE THE LEAD FORM. Submitting currently validates, records consent, and shows
   the confirmation state client-side only — nothing is sent anywhere. Connect the
   form submit handler (search for "No backend in this build") to your CRM, an
   email endpoint, or a form service. Store the consent flag with a timestamp:
   under the DPDP framework that record is the point of the checkbox.

3. WRITE THE PRIVACY POLICY. The footer "Privacy policy" link is a placeholder
   anchor. The consent line references it, so it needs to resolve to a real page
   before you collect a single submission.

Also note: the site contains no testimonials, client logos or claim counts by
design. Do not add social proof you cannot substantiate — the "44 licences"
figure is deliberately presented as reported by others, with a citation
affordance, not as an audited finding of your own.


WHAT IS IN THE PAGE
-------------------
Sticky header (nav, phone, WhatsApp, light/dark toggle) · persistent WhatsApp FAB
Hero · three sourced problem cards
LICENCE FINDER — 12 questions, one per screen, keyboard operable (1-9 to pick,
  Enter to advance), progress bar, then the full grouped result: Central / State /
  Municipal / Conditional, each item expanding to authority, statute, documents,
  government fee, statutory timeline, validity, renewal window and a source link.
  Results are never gated. The contact form only offers the PDF and fee estimate,
  with an unticked consent checkbox.
How it works (4 steps) · Pricing (4 cards, Renewal Shield marked recommended)
For chains (estate status dashboard, illustrative) · Trust (4 points)
FAQ (10 questions) · three SEO guide stubs · final CTA
Footer: contact, offices, compliance disclaimer, sources note

Conditional logic in the Finder: turnover picks the FSSAI tier (basic / state /
central); liquor adds nine excise items; live music adds performance, loudspeaker
and PPL-IPRS (flagged as private, not statutory); LPG or DG adds PESO and MPCB;
100+ seats adds MPCB; cloud kitchen or zero seating drops eating house, signage
and name-board items; 10+ employees adds ESIC, 20+ adds EPFO; 2000+ sq ft adds
the lift licence; leased premises adds the registered agreement.


TECHNICAL
---------
Single file, 87 KB, zero network requests.
Light and dark themes, following prefers-color-scheme, with the toggle choice
remembered in localStorage.
Usable at 360 px width; 44 px minimum touch targets.
Type is Barlow Condensed over Barlow where installed, falling back to the system
UI font — no webfont request, so nothing breaks offline.
