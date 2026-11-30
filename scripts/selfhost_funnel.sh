#!/usr/bin/env bash
set -euo pipefail
# Add only the two blog paths; never reset the shared Funnel listener.
for cmd in tailscale python3 curl; do command -v "$cmd" >/dev/null || exit 1; done
curl --fail --silent http://127.0.0.1:18880/blog/health.json >/dev/null
tailscale serve status --json | python3 -c '
import json, sys
config = json.load(sys.stdin)
for host, entry in config.get("Web", {}).items():
    if not host.endswith(":443"):
        continue
    for path, handler in entry.get("Handlers", {}).items():
        if path.rstrip("/") in ("/blog", "/garden") and not handler.get("Proxy", "").startswith("http://127.0.0.1:18880"):
            raise SystemExit("A blog path is already owned by another service")
'
tailscale funnel --bg --yes --https=443 --set-path=/blog http://127.0.0.1:18880/blog
tailscale funnel --bg --yes --https=443 --set-path=/garden http://127.0.0.1:18880/garden
tailscale funnel status
host="$(tailscale status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')"
curl --fail --silent --show-error --retry 2 --max-time 30 "https://$host/blog/health.json" | python3 -m json.tool
curl --fail --silent --show-error --retry 2 --max-time 30 "https://$host/garden/" | grep -q '<html'
echo "Verified https://$host/blog/ and https://$host/garden/"
