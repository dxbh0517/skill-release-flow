# Fly.io

- `release_command` in `fly.toml` runs migrations in a one-off machine using the
  new image, before machines are updated; a non-zero exit aborts the deploy.
- Strategies: `rolling` (default), `bluegreen`, `canary`, `immediate`.
  `bluegreen` needs health checks; `canary` boots one machine first.
- Rollback: `fly releases` to find the previous image, then
  `fly deploy --image <ref>`. Schema is not rolled back.
- Staging: a separate app (`<app>-staging`) with its own secrets and database.
- Fly Postgres is not a managed service with automatic backups by default on
  every setup; confirm what backs it up, and add an off-provider dump.
