# CrowdPing

Find your friends at concerts when the network is jammed: https://prathit0.github.io

- One text box ("where are you?"). Check-ins are ~200 bytes and retry on their own.
- **Text crew** sends the same check-in (with GPS) as an SMS when data fails; pasting a friend's SMS puts them back on the board.
- **Crew radar**: friends with GPS appear around you with distance and direction, and it works offline.
- **QR invite**: friends scan the code on your Setup tab and land in the crew.
- **Pinned meeting spot**: save the spot where you're standing; everyone gets a compass to it.
- Screen beacon, GPS compass and a Bluetooth signal finder (Android Chrome) for the last few metres.
- Opens with zero signal after the first visit (service worker).

## How it's hosted
- This repo: the app, served by GitHub Pages.
- `backend/supabase-function/`: the Supabase Edge Function `crowdping` (project `crowdping`, Mumbai). It stores only each person's latest check-in per crew in `crowdping_pings` / `crowdping_meets`, via the `crowdping_sync()` database function.
- The function is public on purpose (friends don't sign in); a crew's check-ins are readable only with its code. Check-ins stop showing after 12 hours.
