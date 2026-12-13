# File Map

- `scripts/schema_literal.mjs` and `scripts/schema_sync.test.mjs`: schema detection and simulated version transition.
- `scripts/validate_release.py`: candidate integrity checks before switching releases.
- `scripts/selfhost_activate.sh`: versioned timer entrypoint selection and rollback.

- `src/config.js`: public whiteboard, pages, title, legacy schema fallback.
- `src/App.js`: React Router with optional deployment prefix.
- `src/constantFunction.js`: card loading and rendering.
- `api/heptabase.js`: existing Vercel proxy.
- `scripts/heptabase_schema_guard.mjs`: live schema discovery and verification.
- `scripts/selfhost_snapshot.mjs`: public article/image snapshot.
- `scripts/selfhost_server.py`: allowlisted static files and snapshot serving.
- `scripts/selfhost_setup.sh`: repeatable user-service installation.
- `scripts/selfhost_funnel.sh`: add the two public paths without resetting existing services.
- `scripts/selfhost_refresh.sh`: scheduled candidate build and atomic promotion.
- `scripts/test_selfhost_server.py`: route and source-isolation smoke test.
- `scripts/selfhost_verify.py`: deployed article/assets/image hash verification over loopback HTTP.
