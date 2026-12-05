# Where migrations run, per host

The best place is after the build and **after** the gate, but **before** the
new code takes traffic. Hosts differ in whether such a step exists.

| Host | Release step available | Recommended |
| --- | --- | --- |
| Fly.io | `[deploy] release_command` runs in a temporary machine after build, before rollout; a failure aborts the deploy | use it |
| Heroku-style (`Procfile` `release:`) | release phase, same semantics | use it |
| Render | pre-deploy command (paid instance types) | use it; on free, a CI job before triggering deploy |
| Kubernetes | Job or Helm `pre-upgrade` hook | use it, with `backoffLimit: 0` |
| Compose / VPS | `docker compose run --rm app <migrate>` before `up -d` | deploy script |
| Vercel | none; the build is the only step | migrate in the build for production/staging targets only, with expand-only migrations; or migrate from a CI job that runs after the check passes and before promoting |
| Netlify | none; build only | same as Vercel |
| Cloudflare Workers + D1 | none | CI job: `wrangler d1 migrations apply <db> --remote --env production` before `wrangler deploy` |

## Deciding inside a build

Environment variables that tell you where you are:

| Host | Production | Preview | Custom/staging |
| --- | --- | --- | --- |
| Vercel | `VERCEL_ENV=production` | `VERCEL_ENV=preview` | `VERCEL_ENV=preview` and `VERCEL_TARGET_ENV=<name>` |
| Netlify | `CONTEXT=production` | `CONTEXT=deploy-preview` | `CONTEXT=branch-deploy`, `BRANCH` |
| Render | `IS_PULL_REQUEST=false` | `IS_PULL_REQUEST=true` | service name |
| Cloudflare Pages | `CF_PAGES_BRANCH` = production branch | other branches | — |

Do not trust these alone to decide that a **laptop** is a deploy host: some
CLIs write them into local env files (for example `vercel env pull` writes
`VERCEL_ENV=development` and other system variables), and tools that load env
files will then export them. Require a variable that only the build has, such
as `CI=1` together with the host marker, and still refuse non-production
targets.

## Connection

Use the direct (unpooled) URL for migrations: `DATABASE_URL_UNPOOLED`,
`DIRECT_URL`, or the provider's equivalent. Transaction-mode poolers break
advisory locks and some DDL.

## Failure handling

A failed migration must fail the deploy. Do not wrap it in `|| true`. Partial
failure on databases without transactional DDL (MySQL) needs a manual fix:
stop, inspect, roll forward.
