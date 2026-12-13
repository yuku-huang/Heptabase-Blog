#!/usr/bin/env bash
# Run from a versioned pair after --check. Switch only the timer entrypoint.
set -euo pipefail
ROOT="${BLOG_ROOT:-$HOME/apps/heptabase-sites}"
PAIR="$(dirname "$(dirname "$(dirname "$(readlink -f "$0")")")")"
[[ "$PAIR" == "$ROOT"/versions/* && -L "$ROOT/current" ]] || exit 2
entry="$ROOT/source/scripts/selfhost_refresh.sh"
previous="$PAIR/previous-refresh.sh"
target="$PAIR/source/scripts/selfhost_refresh.sh"
exec 9>"$ROOT/refresh.lock"
flock -n 9 || { echo 'Refresh in progress' >&2; exit 75; }
case "${1:-}" in
    activate)
        [[ "$(readlink -f "$entry")" != "$target" ]] || exit 0
        test -s "$PAIR/garden-base-url"
        test -f "$PAIR/quartz/scripts/snapshot.mjs"
        test -f "$PAIR/quartz/node_modules/.package-lock.json"
        test -f "$target"
        test -f "$entry"
        if [[ ! -e "$previous" ]]; then
            cp -a "$entry" "$previous"
            readlink -f "$ROOT/current" > "$PAIR/previous-release"
        fi
        cmp -s "$entry" "$previous" || { echo 'Entrypoint changed' >&2; exit 1; }
        ln -s "$target" "$entry.new.$$"
        mv -Tf "$entry.new.$$" "$entry"
        ;;
    rollback)
        [[ "$(readlink -f "$entry")" == "$target" ]] || exit 0
        last="$(cat "$PAIR/previous-release")"
        [[ "$last" == "$ROOT"/releases/* && -s "$last/snapshot.json" && -s "$last/garden/index.html" ]]
        cp -a "$previous" "$entry.new.$$"
        mv -Tf "$entry.new.$$" "$entry"
        ln -s "$last" "$ROOT/current.rollback.$$"
        mv -Tf "$ROOT/current.rollback.$$" "$ROOT/current"
        ;;
    *) echo 'Use activate or rollback' >&2; exit 2 ;;
esac
