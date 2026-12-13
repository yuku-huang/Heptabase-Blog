#!/usr/bin/env bash
set -euo pipefail
# Run under the owner's systemd user account. Never publish incomplete builds.
ROOT="${BLOG_ROOT:-$HOME/apps/heptabase-sites}"
for cmd in node npm python3 flock; do command -v "$cmd" >/dev/null || { echo "Missing $cmd" >&2; exit 1; }; done
SOURCE="$(dirname "$(dirname "$(readlink -f "$0")")")"
PAIR="$(dirname "$SOURCE")"
QUARTZ="$PAIR/quartz"
test -f "$QUARTZ/scripts/snapshot.mjs" || { echo 'Missing matching Quartz importer' >&2; exit 1; }
export GARDEN_BASE_URL="${GARDEN_BASE_URL:-$(cat "$PAIR/garden-base-url")}"
test -n "$GARDEN_BASE_URL"
unset GARDEN_PREVIEW
case "${1:-}" in ''|--check) ;; *) echo 'Expected --check or no argument' >&2; exit 2 ;; esac
exec 9>"$ROOT/refresh.lock"
flock -n 9 || { echo 'Another refresh is running' >&2; exit 75; }
stage=snapshot
record() {
    printf '%s %s %s\n' "$(date -u +%FT%TZ)" "$stage" "$1" > "$ROOT/refresh-status.tmp"
    mv -Tf "$ROOT/refresh-status.tmp" "$ROOT/refresh-status"
}
trap 'record "$?"' EXIT
release="$ROOT/releases/$(date -u +%Y%m%dT%H%M%S)-$$"
mkdir "$release"
cd "$SOURCE"
node scripts/selfhost_snapshot.mjs "$release" "$ROOT"
stage=frontend
if ! test -d "$ROOT/frontend"; then
    PUBLIC_URL=/blog npm run build
    cp -a build "$ROOT/frontend"
fi
cp -a "$ROOT/frontend" "$release/blog"
stage=import
cd "$QUARTZ"
SELFHOST_SNAPSHOT="$release" node fetchHeptabase.mjs
stage=build
node quartz/bootstrap-cli.mjs build -d "$release/markdown" -o "$release/garden" --concurrency 2
stage=validate
test -s "$release/blog/index.html"
test -s "$release/garden/index.html"
python3 -B "$SOURCE/scripts/validate_release.py" "$release"
if [[ "${1:-}" == --check ]]; then
    stage=checked
    echo "Checked $release"
    exit 0
fi
stage=switch
ln -s "$release" "$ROOT/current.new.$$"
mv -Tf "$ROOT/current.new.$$" "$ROOT/current"
stage=published
echo "Published $release"
