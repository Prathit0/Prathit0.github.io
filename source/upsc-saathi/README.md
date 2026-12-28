# UPSC Saathi

The syllabus on one sheet, with tests, revision and India's rankings. It takes in the older India Index.

- `data/syllabus.js` is the sheet. Progress is saved by position, so only add new topics at the end of a list.
- `lib/csat.js` makes the CSAT tests from a seed, using `lib/generators.js` (shared with NEEV) and the passages in `data/passages.js`. The passages were written for this site.
- `components/Test.js` is the test, the marks and the “guess or skip” report.
- `data/india.js` holds the rankings. To update one, add the new edition at the end of `past`, then change `of`, `score`, `out` and `src`. The quiz follows by itself.
- The exam dates are in `EXAMS` in `components/App.js`.
- Everything is saved in the browser under `upsc_guest_*`, the names the first version used.
- `public/.well-known/assetlinks.json` belongs to the Android app `com.upscsaathi.app`.
