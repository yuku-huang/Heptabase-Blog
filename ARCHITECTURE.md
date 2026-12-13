# Architecture

React renders Heptabase cards. Vercel uses `api/heptabase.js`; the self-hosted
deployment instead serves an hourly, validated snapshot at `/blog/api/heptabase`.
Visitors do not need to call Heptabase or know its current schema number.

`selfhost_snapshot.mjs` resolves the live public API schema with the schema guard,
fetches only the configured public whiteboard and its cards, downloads public
images (including fileId attachments via public whiteboard sharing), and rewrites
image nodes to content-hashed local assets. Conditional requests reuse unchanged
images; failed downloads retain an existing cached image where available.
No account credentials or private cards are exported.

`selfhost_refresh.sh` finds the paired source and Quartz directories from the
resolved script path. A versioned pair is selected by the timer entrypoint.
The cached React frontend and fresh public snapshot go into a unique release.
Quartz at `079cccdcb4bddf31fb125fe5735a97befd3e1bd8` consumes that release's
structure.json and snapshot.json via SELFHOST_SNAPSHOT and generates a fresh
markdown directory. No runtime source edits or content-directory cleanup occur.
The garden's host/path comes from the pair's garden-base-url file.

The guard resolves the numeric schema from the current main bundle or older
chunk formats and verifies it with the public API on every run. Unknown and
conflicting values stop publication. The exporter validates membership, document
shape and About. validate_release.py compares page IDs, rendered files, timestamp
and image presence before an atomic switch. The last attempt stage and exit
code stay outside the web root in refresh-status. Public health data includes
hashed failure identifiers instead of original image URLs. No automatic Git
pull or frontend redesign is part of content refresh.

Python standard-library HTTP server binds 127.0.0.1:18880 and exposes only
`/blog/`, `/garden/`, assets, snapshot and health report. Tailscale Funnel adds
those two paths to the existing HTTPS listener. Existing root handlers remain.
Source directories, manifests, systemd configuration and environment files are
outside the public serving allowlist.

Failures are recorded in the systemd journal. `/blog/health.json` reports the last
published snapshot time and image failures; inspect the refresh unit to distinguish
a stale last success from a currently successful refresh. Unknown API changes
still require a code fix. Retained release/image files need periodic disk review.
