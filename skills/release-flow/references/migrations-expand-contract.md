# Expand / contract migrations

Rule: at every moment, the code that is live must work with the schema that
is live. Because the migration runs before (or while) new code takes traffic,
and because rollback brings old code back onto the new schema, every
migration must be readable and writable by **both** the previous and the next
version of the app.

## The three-release pattern

| Change | Release 1 (expand) | Release 2 (migrate) | Release 3 (contract) |
| --- | --- | --- | --- |
| Rename column `a` → `b` | add `b` nullable; code writes both, reads `a` | backfill `b`; code reads `b`, still writes both | stop writing `a`; drop `a` (after rollback window) |
| Add NOT NULL column | add nullable with default; code writes it | backfill; | set NOT NULL |
| Drop column | code stops reading/writing it | — | drop column |
| Change type | add new column, dual-write | backfill, switch reads | drop old |
| Split table | create new table, dual-write | backfill, switch reads | drop old columns |
| Add index on a big table | `CREATE INDEX CONCURRENTLY` (outside a transaction) | — | — |
| Add foreign key | add `NOT VALID` | `VALIDATE CONSTRAINT` | — |

"After the rollback window" means no deployment you might roll back to still
uses the old shape.

## Review checklist for a migration in a PR

- [ ] Only additive changes, or the removal's code change shipped in an earlier release.
- [ ] No `DROP`, `RENAME`, type change or `NOT NULL` without default on a column the live code uses.
- [ ] Long-running operations (big index, table rewrite) use the online form or are scheduled.
- [ ] Backfills are batched and idempotent, run as a separate job, not inside the deploy's migration step.
- [ ] Lock timeouts set (`SET lock_timeout = '5s'`) so a migration fails fast instead of blocking traffic.
- [ ] The migration was applied to a copy (preview branch or staging) before production.

## ORM notes

- Prisma: `migrate dev` generates; edit the SQL for expand/contract steps
  (Prisma will happily generate a drop-and-add for a rename). `migrate deploy`
  applies and takes an advisory lock.
- Drizzle: `drizzle-kit generate` then `drizzle-kit migrate`; avoid `push` on real data.
- Rails: `strong_migrations` gem flags unsafe operations.
- Django: `django-pg-zero-downtime-migrations` or manual `SeparateDatabaseAndState`.
- Alembic: write explicit `op.add_column` steps; autogenerate renames as drop+add.
