---
name: release-flow
description: Design the path from merged code to production and back - promotion gates, an optional staging environment, gradual rollout, instant rollback, database migrations that run in the deploy using expand/contract so rollback stays safe, off-provider backups and a rehearsed rollback/restore drill. Detects the host (Vercel, Netlify, Cloudflare, Fly, Render, container/VPS), the ORM and the current build/migrate commands, and finds ordering hazards such as migrations that run before the production gate or on preview builds. Use when the user says "set up staging", "run migrations on deploy", "zero-downtime migration", "how do I roll back safely", "canary / rolling release", "expand and contract", "rollback drill", "restore drill", "we're moving hosts", or "is our release process safe". Not for opening, merging and deploying one specific change (ship), hooks and CI (quality-gates), or which data each environment uses (environment-model).
---

# Release flow

Goal: production changes only through one path, every step of that path can
be undone, and the undo has been tried.

## Workflow

### 1. Detect and draw today's path

```bash
sh <this skill>/scripts/detect-stack.sh [project-dir]
```

Then read the build and deploy configuration (package scripts such as
`build`/`vercel-build`/`postinstall`, `Procfile` release phase, `fly.toml`
`release_command`, `render.yaml` `preDeployCommand`, CI deploy jobs, Docker
entrypoints) and draw the path as it really is:

```
merge to main → host builds (runs: prisma generate, prisma migrate deploy, next build)
             → domain moves immediately (no gate) → 100% of traffic
rollback: host "instant rollback" (code only)
```

Read the host reference: [hosting-vercel](references/hosting-vercel.md),
[hosting-netlify](references/hosting-netlify.md),
[hosting-cloudflare](references/hosting-cloudflare.md),
[hosting-fly](references/hosting-fly.md),
[hosting-render](references/hosting-render.md),
[hosting-container](references/hosting-container.md) (VPS, Kubernetes,
anything else). Mobile apps: [references/mobile-releases.md](references/mobile-releases.md).

### 2. Look for these hazards first

| Hazard | Why it hurts | Fix |
| --- | --- | --- |
| Migration runs in **every** build, including previews | a preview whose `DATABASE_URL` is production applies an unmerged migration to production | migrate only for production/staging targets; previews only when they have their own database |
| Migration runs **before** the production gate (CI check, manual promote, rollout) | the database moves ahead even when the deploy is then blocked or rolled back | treat every migration as expand-only and backward-compatible; or move migration into a release step after the gate |
| Code rollback with a non-backward-compatible schema | rolled-back code crashes on the new schema | expand/contract: [references/migrations-expand-contract.md](references/migrations-expand-contract.md) |
| Env validation only at server start | a missing variable passes the build, then every request fails after promotion | validate for the **target** environment during the build as well (secrets-hygiene) |
| Point-in-time restore is the only backup | same provider, same account: account loss, project deletion or provider incident takes both | scheduled off-provider logical dump, encrypted, with retention |
| Rollback never tried | the first attempt happens during an incident | the drill in step 6 |
| Two builds migrate at once | lock contention or half-applied changes | the migrator's lock (most ORMs take an advisory lock); serialise production deploys |
| Pooled connection used for DDL | some poolers break migrations | use the direct/unpooled URL for migrations |

### 3. Choose the target flow per tier

| Tier | Flow |
| --- | --- |
| Product with users or revenue | PR → preview (own data) → CI + E2E → merge → **staging** (migration rehearsal) → production behind the gate → gradual rollout → watch → done |
| Client site / internal tool | PR → preview → CI → merge → production behind the gate; instant rollback is the safety net |
| Library / CLI | PR → CI → tag → release job publishes |

Staging is worth it when migrations or integrations are risky; otherwise
preview + instant rollback is enough. Say which and why. Do not assume paid
features (custom environments, rolling releases, deployment checks may need a
paid plan); give the free alternative from the host reference.

### 4. Migrations on deploy

Generic decision logic (template: [assets/migrate-on-deploy.mjs](assets/migrate-on-deploy.mjs)):

```
not running on the deploy host           → skip (laptops never migrate remote DBs)
target = production or a named staging   → migrate with the direct URL
target = preview                          → migrate only if previews have their own DB (opt-in flag)
anything else                             → skip and say why
```

Placement per host and ORM: [references/migrate-on-deploy.md](references/migrate-on-deploy.md).
Every migration in a PR must pass the expand/contract review: could the
**currently live** code run against the new schema? If not, split it.

### 5. Rollout and rollback

- Gradual rollout (canary, rolling release, traffic splitting) where the host
  offers it; otherwise deploy at a quiet time and watch error rate for N
  minutes with a pre-agreed abort threshold.
- Rollback means three different things; write down which apply:
  1. **Code**: host instant rollback / redeploy previous image. Seconds.
  2. **Config**: env var changes need a redeploy to take effect and are *not*
     reverted by a code rollback on most hosts.
  3. **Data/schema**: never by down-migration in a hurry. Roll forward with a
     fix, or restore to a branch/point in time and copy back what is needed.

### 6. Backups and drills

[references/backups-and-drills.md](references/backups-and-drills.md) has the
procedure. Minimum: an off-provider dump on a schedule, and a quarterly drill
that (a) rolls production code back and forward on a quiet day, (b) restores
the database to a scratch branch or instance and runs the app's smoke test
against it, and (c) records how long each took. Log template:
[assets/drill-log.md](assets/drill-log.md).

### 7. Moving between hosts

Read [references/host-migration.md](references/host-migration.md) before
moving. Host-specific assumptions hide in code: which proxy headers carry the
client IP (rate limits and audit logs break or become spoofable), cron
definitions, region and latency to the database, file system writes, long
requests, and the privacy policy's list of processors.

## Safety

- Anything that deploys, promotes, rolls back, migrates or restores
  production needs the user's explicit go-ahead at that moment, with the
  exact command and its undo.
- Drills run against scratch branches or instances, never by restoring over
  production.
- After any production action: verify the deployment is live for the
  expected commit, the health endpoint and one real user path respond, and
  the error rate is normal.

## Hand-offs

**ship** (if installed) executes a single change through this path.
**quality-gates** builds the CI check the gate waits for. **environment-model**
gives staging and previews their own data.
