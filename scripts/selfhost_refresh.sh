#!/usr/bin/env bash
set -euo pipefail
# Run under the owner's systemd user account. Never publish incomplete builds.
ROOT="${BLOG_ROOT:-$HOME/apps/heptabase-sites}"
for cmd in node npm python3 flock; do command -v "$cmd" >/dev/null || { echo "Missing $cmd" >&2; exit 1; }; done
test -d "$ROOT/source" && test -d "$ROOT/quartz" || { echo 'Run selfhost_setup.sh first' >&2; exit 1; }
exec 9>"$ROOT/refresh.lock"
flock -n 9 || exit 0
release="$ROOT/releases/$(date -u +%Y%m%dT%H%M%S)-$$"
mkdir -p "$release"
cd "$ROOT/source"
node scripts/selfhost_snapshot.mjs "$release" "$ROOT"
if ! test -d "$ROOT/frontend"; then
    PUBLIC_URL=/blog npm run build
    cp -a build "$ROOT/frontend"
fi
cp -a "$ROOT/frontend" "$release/blog"
# Quartz runs in its dedicated checkout, never in the owner's working copy.
cd "$ROOT/quartz"
SNAPSHOT_RELEASE="$release" python3 - <<'PY'
import os
from pathlib import Path
p = Path('fetchHeptabase.mjs')
source = p.read_text()
if 'SELFHOST_SNAPSHOT' not in source:
    source = source.replace("const structure = await fetchWhiteboardStructure(WHITEBOARD_UUID)", "const structure = JSON.parse(fs.readFileSync(process.env.SELFHOST_SNAPSHOT + '/structure.json', 'utf8'))")
    source = source.replace('const result = await fetchCards(chunk)', "const result = Object.fromEntries(JSON.parse(fs.readFileSync(process.env.SELFHOST_SNAPSHOT + '/snapshot.json', 'utf8')).data.cards.filter(c => chunk.includes(c.id)).map(c => [c.id, c]))")
    if 'const result = await fetchCards(chunk)' in source or 'const structure = await fetchWhiteboardStructure' in source:
        raise RuntimeError('Quartz exporter changed; review adapter')
    p.write_text(source)
PY
SELFHOST_SNAPSHOT="$release" node fetchHeptabase.mjs
npx --no-install quartz build -o "$release/garden" --concurrency 2
test -s "$release/blog/index.html"
test -s "$release/garden/index.html"
ln -s "$release" "$ROOT/current.new"
mv -Tf "$ROOT/current.new" "$ROOT/current"
echo "Published $release"
