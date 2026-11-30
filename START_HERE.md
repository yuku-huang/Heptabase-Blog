# Start Here

Read `AGENT_CONTEXT/01_CURRENT_STATUS.md`, `ARCHITECTURE.md`, then the relevant
source. The working directory moved to
`C:\Second brain\research data\Heptabae_project\Heptabase_blog`.

Development: Node 24, `npm ci --legacy-peer-deps`, `npm start`.
Build: `PUBLIC_URL=/blog npm run build` (PowerShell: `$env:PUBLIC_URL='/blog'`).
Self-hosted operation: see the self-hosting section in README.
Tests: `python scripts/test_selfhost_server.py`, `node scripts/heptabase_schema_guard.mjs`.

Never commit `.env*`, generated assets, source snapshots or unrelated Quartz drafts.
