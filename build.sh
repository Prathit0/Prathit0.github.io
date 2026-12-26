#!/bin/bash
# Builds the sites in source/ and puts the finished copy in the folder visitors see.
set -e; cd "$(dirname "$0")"
for s in ${@:-neev lifepad house-party-fun ucharan-helper upsc-saathi india-index}; do
  echo "== $s"; rm -rf "./$s"
  if [ -f "source/$s/package.json" ]; then (cd "source/$s"; [ -d node_modules ] || npm ci --no-audit --no-fund; npx next build); cp -r "source/$s/out" "$s"
  else mkdir "$s"; cp -r "source/$s/"* "$s/"; rm -f "$s/README.md"; fi
done
