# Prathit's websites

Every site is a folder here, and each folder is its address.

| Site | Address | What it is |
|---|---|---|
| CrowdPing | https://prathit0.github.io/ | Find your friends at a concert when the network is jammed |
| NEEV | https://prathit0.github.io/neev/ | 162 chapters as a wall of bricks, 69 technologies explained, a brain gym, 13 games |
| LifePad | https://prathit0.github.io/lifepad/ | Three small things a day, next to tasks, money, habits and notes |
| House Party Fun | https://prathit0.github.io/house-party-fun/ | 12 party games the phone runs, and the rules of 80 more |
| Ucharan Helper | https://prathit0.github.io/ucharan-helper/ | Say any English word right, with help in Devanagari |
| UPSC Saathi | https://prathit0.github.io/upsc-saathi/ | The whole syllabus as an OMR sheet |
| India Index | https://prathit0.github.io/india-index/ | India in 13 world rankings, with sources |

## How it is arranged

- `source/<site>` is the code you change. `<site>` at the top level is the built copy that visitors see, so never edit that one by hand.
- `./build.sh` rebuilds everything, and `./build.sh neev` rebuilds one site. Then commit both folders.
- CrowdPing is plain files at the top level. See `source/CROWDPING.md`.
- Nothing here needs a server or a secret key, except CrowdPing's check-ins, which use a Supabase function (`backend/`).

## The old projects

The branches that start with `old/` are full copies, with history, of the projects from the earlier GitHub account, Prathit-Mukesh. NihonGo is inside `old/mayabazaar-and-nihongo` at commit 97079d8, and Box Office Atlas is inside `old/akshar-gyan-and-box-office` at commit f031a45.
