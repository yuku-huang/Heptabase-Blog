# Rules and Conventions

Keep personal configuration and upstream fixes separate. Check actual Git state
before merging; scan tracked files for conflict markers and validate data/builds.
Never treat a successful merge commit as proof that a site deploys.

Self-hosted refreshes must validate public data and build both templates before
switching current. Preserve the previous release on failure. Do not export private
Heptabase data or credentials. Preserve existing Funnel handlers. Image URLs are
rewritten only on image nodes; cached bytes use content hashes.

No installed Skill was changed: these are repository-specific publishing rules.

Policy provenance for 2026-11-30 task: official Heptabase connected tools,
Router `662077f1-6f0a-4d25-95fa-5a3d48f3853d` v0.9.6;
registry resolved Skill `7004b48d-cb3f-4d09-87f8-663f184c5c8c` v0.1
(registry version agrees). Read at 2026-11-30 21:54 Asia/Taipei, 203 complete
Skill lines. SHA-256 of the returned UTF-8 line-numbered Skill text:
`ed4d92512ebb90b1f8d6d4ad9513ad19523e272a5a88915a6843bdf8782b4492`.
The dedicated local heptabase_policy MCP was not available; used the authorized
official Heptabase fallback, not a local cached policy.
