# UPSC Saathi

The whole UPSC syllabus on one sheet, like an OMR form. Darken a bubble when you have read a topic, made notes, or revised it. It also has a weekly timetable, habits, a study timer, MCQ and answer logs with negative marking, revision reminders and a book list.

Live at https://prathit0.github.io/upsc-saathi/

- `npm install`, then `npm run dev`. `npm run build` writes plain files to `out`. No environment variables are needed.
- `data/syllabus.js` holds the topics, books and habits. Only add topics at the end of a list, because progress is saved by position.
- `lib/store.js` saves everything in the browser under `upsc_guest_*`, the same names the old guest mode used.
- `components/App.js` holds the five screens.

Version 2 had sign-in through Supabase. That project stopped answering, so version 3 has no accounts and no server. Users can download a backup file and open it on another phone. If accounts are ever wanted again, the old code is in the git history before this version.
