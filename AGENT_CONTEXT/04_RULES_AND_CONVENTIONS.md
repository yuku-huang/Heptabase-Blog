# Rules and Conventions

Keep personal configuration and upstream fixes separate. Check actual Git state
before merging; scan tracked files for conflict markers and validate data/builds.
Never treat a successful merge commit as proof that a site deploys.

Self-hosted refreshes must validate public data and build both templates before
switching current. Preserve the previous release on failure. Do not export private
Heptabase data or credentials. Preserve existing Funnel handlers. Image URLs are
rewritten only on image nodes; cached bytes use content hashes.

No installed Skill was changed: these are repository-specific publishing rules.
