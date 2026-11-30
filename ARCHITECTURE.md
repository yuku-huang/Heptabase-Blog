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

`selfhost_refresh.sh` builds a candidate release: React frontend, snapshot,
status, and Quartz output. Quartz source is pinned at
`79e41459e198747be66aab01f6c5ead075223efd` in a dedicated server checkout;
its exporter reads the same snapshot via a checked runtime adapter. Local Quartz
drafts and package changes are not used. Only after both index files exist does
an atomic symlink switch publish the candidate. Failures leave `current` intact.

Python standard-library HTTP server binds 127.0.0.1:18880 and exposes only
`/blog/`, `/garden/`, assets, snapshot and health report. Tailscale Funnel adds
those two paths to the existing HTTPS listener. Existing root handlers remain.
Source directories, manifests, systemd configuration and environment files are
outside the public serving allowlist.

Failures are recorded in the systemd journal. `/blog/health.json` reports the last
published snapshot time and image failures; inspect the refresh unit to distinguish
a stale last success from a currently successful refresh. Unknown API changes
still require a code fix. Retained release/image files need periodic disk review.
