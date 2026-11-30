#!/usr/bin/env bash
set -euo pipefail
# Source archives must contain committed public code only, not .env or user drafts.
ROOT="${BLOG_ROOT:-$HOME/apps/heptabase-sites}"
for cmd in node npm python3 systemctl git; do command -v "$cmd" >/dev/null || { echo "Missing $cmd" >&2; exit 1; }; done
test "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 || { echo 'Node 22+ required (24 recommended)' >&2; exit 1; }
test -f "$ROOT/source/package.json"
mkdir -p "$ROOT/releases" "$HOME/.config/systemd/user"
if ! test -d "$ROOT/quartz/.git"; then
    git clone --no-checkout https://github.com/yuku-huang/quartz_for_heptabase.git "$ROOT/quartz"
    git -C "$ROOT/quartz" checkout --detach 79e41459e198747be66aab01f6c5ead075223efd
fi
cd "$ROOT/source"
if ! test -d "$ROOT/frontend"; then npm ci --legacy-peer-deps --no-audit --no-fund; fi
cd "$ROOT/quartz"
npm ci --no-audit --no-fund
node - "$ROOT/quartz/quartz.config.ts" <<'JS'
const fs = require('fs'); const file = process.argv[2];
const content = fs.readFileSync(file, 'utf8');
fs.writeFileSync(file, content.replace(/baseUrl: "[^"]+"/, 'baseUrl: "yuku-precision-tower-7910.tail3b8671.ts.net/garden"'));
JS
NODE_BIN="$(dirname "$(command -v node)")"
cat > "$HOME/.config/systemd/user/heptabase-sites.service" <<EOF
[Unit]
Description=Public Heptabase blogs (published files only)
[Service]
ExecStart=/usr/bin/python3 -B "$ROOT/source/scripts/selfhost_server.py" --root "$ROOT"
Restart=on-failure
NoNewPrivileges=yes
PrivateTmp=yes
[Install]
WantedBy=default.target
EOF
cat > "$HOME/.config/systemd/user/heptabase-sites-refresh.service" <<EOF
[Unit]
Description=Refresh public articles, schema and images; atomically publish both blogs
[Service]
Type=oneshot
Environment="PATH=$NODE_BIN:/usr/local/bin:/usr/bin:/bin"
Environment="BLOG_ROOT=$ROOT"
ExecStart=/bin/bash "$ROOT/source/scripts/selfhost_refresh.sh"
TimeoutStartSec=30min
EOF
cat > "$HOME/.config/systemd/user/heptabase-sites-refresh.timer" <<'EOF'
[Unit]
Description=Update Heptabase blogs every hour
[Timer]
OnBootSec=5min
OnUnitActiveSec=1h
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl --user daemon-reload
systemctl --user start heptabase-sites-refresh.service
systemctl --user enable --now heptabase-sites.service heptabase-sites-refresh.timer
echo 'Ready on 127.0.0.1:18880; public Funnel routes are configured separately.'
