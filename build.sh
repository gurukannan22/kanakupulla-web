#!/usr/bin/env bash
# Vercel runs this. It copies the page to dist/ and puts the current app file
# beside it, so that visitors download from this site and nowhere else.
set -euo pipefail
cd "$(dirname "$0")"
read_release() { node -p "require('./release.json').$1 || ''"; }

rm -rf dist
mkdir dist
cp -r assets ./*.html ./*.css ./*.js release.json dist/

# "Last updated on" is the day of the newest commit, in India: a new version of
# the app or a change to the page. It falls back to today.
commit=$(git log -1 --format=%ct 2>/dev/null || date +%s)
sed -i "s|<time class=\"js-updated\">[^<]*|<time datetime=\"$(TZ=Asia/Kolkata date -d "@$commit" +%F)\">$(TZ=Asia/Kolkata LC_ALL=C date -d "@$commit" '+%-d %B %Y')|" dist/index.html

name=$(read_release name)
[ -n "$name" ] || exit 0
curl --fail --silent --show-error --location --retry 5 --retry-all-errors \
  --output dist/kanakupulla.apk \
  "https://github.com/gurukannan22/kanakupulla-web/releases/download/v$name/kanakupulla.apk"
# A wrong file stops the build, and the site stays as it was.
echo "$(read_release sha256)  dist/kanakupulla.apk" | sha256sum --check
