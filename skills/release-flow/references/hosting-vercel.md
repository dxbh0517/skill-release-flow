# Vercel

| Capability | How | Plan note |
| --- | --- | --- |
| Gate production on CI | Deployment Checks: production build completes, domain assignment waits for named checks | check plan |
| Manual promotion | `vercel deploy --prod --skip-domain` → test → `vercel promote <url>` | all |
| Instant rollback | `vercel rollback [<url>]` (no rebuild) | Hobby may be limited to the previous deployment |
| Gradual rollout | Rolling Releases (percentage stages, approve/abort; enables skew protection) | paid |
| Staging | Custom Environments (own env vars, domain, branch tracking) | paid; free alternative: a second project or a `staging` branch with branch-scoped Preview variables and a fixed domain alias |
| Skew protection | keeps clients on matching server version during deploys | paid |
| Alerts | Observability alerts on error rate/latency | plan dependent |
| Cron | `crons` in `vercel.json`/`vercel.ts`; runs on production only | limits per plan |
| Spend control | Spend Management hard limit | paid |

Notes:
- `vercel-build` script runs instead of `build` if present; put migration logic
  there, not in `build`, so local `build` never migrates.
- Env var changes apply only to new deployments; a rollback does not restore
  old env values.
- Rollback does not touch the database. See expand/contract.
- Monorepo with several projects: set an Ignored Build Step so unrelated
  changes do not rebuild (and re-migrate).
