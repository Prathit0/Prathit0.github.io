#!/bin/bash
# Builds the apps in source/ and puts the finished copies where GitHub Pages shows them.
# CrowdPing sits at the top of the address; NEEV, LifePad and UPSC Saathi each have a folder. The other five live only on Vercel.
set -e; cd "$(dirname "$0")"
for s in ${@:-crowdping neev lifepad upsc-saathi}; do
  echo "== $s"; (cd "source/$s"; [ -d node_modules ] || npm ci --no-audit --no-fund; npm run build)
  if [ "$s" = crowdping ]; then rm -rf _next play split index.html; rm -rf source/crowdping/out/404 source/crowdping/out/_not-found source/crowdping/out/404.html; cp -r source/crowdping/out/. .
  else rm -rf "./$s"; cp -r "source/$s/out" "$s"; fi
done
