# Backups and drills

## Backups

| Layer | What | Where | Check |
| --- | --- | --- | --- |
| Provider PITR / snapshots | point-in-time restore inside the provider | same provider and account | restore window length, cost |
| **Off-provider logical dump** | `pg_dump -Fc`, `mysqldump --single-transaction`, `sqlite3 .backup`, `wrangler d1 export` | object storage in a different account/provider, encrypted (age/gpg), lifecycle retention | size trend, last success |
| Files / object storage | bucket replication or versioning | different account if possible | |
| Config | env var names and non-secret config exported; secrets in the secret manager | repo or secret manager | |

PITR protects against bad writes; only an off-provider copy protects against
account loss, deleted projects, billing suspension or a provider incident.
When retiring an old backup job (for example one that targets a previous
host), replace it in the same change, do not just delete it.

Run the dump from a scheduled job that already holds a **read-only** database
role, not from a laptop. Free schedulers: CI cron (costs minutes), the host's
cron, or a small worker.

## Drill (quarterly, and after any change to the release path)

1. **Code rollback**: on a quiet day, roll production back one deployment with
   the host's rollback, check health, roll forward. Record time to recover.
2. **Config rollback**: change a harmless env var in a non-production
   environment, redeploy, revert; confirm you know it needs a redeploy.
3. **Database restore**: restore production to a scratch branch/instance at a
   point 1 hour ago (or from last night's dump into a local container). Run
   migrations status and the smoke test against it. Delete it afterwards.
4. **Off-provider dump**: download last night's dump, decrypt, restore locally,
   count rows in key tables.
5. Write the log (assets/drill-log.md): date, what was tried, time taken, what
   failed, follow-ups.

Never restore over production as a drill. If the plan caps protected branches
or restores (some providers create a protected backup branch on restore),
clean up the backup after the drill.
