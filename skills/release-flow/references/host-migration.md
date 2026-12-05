# Moving an app between hosts

Checklist; each item has broken real migrations.

- **Client IP**: each host sets different proxy headers (`x-forwarded-for`,
  `x-real-ip`, host-specific ones) and overwrites different ones. Rate limits,
  audit logs and fraud checks must read the header the new host guarantees and
  ignore client-supplied copies. If traffic passes through your own proxy
  (web → API), forward the visitor IP in a header signed or keyed with a shared
  secret, and strip client-sent copies.
- **Trust proxy settings** (`app.set('trust proxy', ...)`, framework equivalents)
  sized for the new hop count, enabled only behind the host's edge.
- **Port and host binding**: the platform's `PORT`, `0.0.0.0` vs `127.0.0.1`.
- **Cron and background workers**: move schedules; disable the old ones last.
- **Long requests and file system**: serverless limits on duration, body size,
  and read-only file systems.
- **Region**: put compute next to the database; check latency before cut-over.
- **Env vars**: export names from the old host, set on the new one per
  environment, compare name lists.
- **Backups and jobs** that targeted the old host (scheduled dumps, health
  checks, monitors): replace, then remove.
- **Leftover config and credentials**: old host config files, CLI login tokens
  on machines, webhooks pointing at the old URL.
- **Legal**: privacy policy and terms list processors and hosting locations;
  update them.
- **DNS**: lower TTL a day before; cut over; keep the old deployment running
  until traffic drains.
