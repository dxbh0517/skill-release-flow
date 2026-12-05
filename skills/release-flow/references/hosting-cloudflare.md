# Cloudflare Workers / Pages

- Workers versions: `wrangler versions upload` creates a version without
  serving it; `wrangler versions deploy` splits traffic by percentage (gradual
  deployment); `wrangler rollback` returns to a previous version.
- Environments: `[env.staging]`, `[env.production]` in the wrangler config,
  each with its own bindings (D1, KV, R2, queues). A forgotten binding override
  points staging at production data; diff the bindings per env.
- D1 migrations: `wrangler d1 migrations apply <db> --remote --env <env>` from
  CI before deploying code. D1 Time Travel restores within a window; export for
  off-provider backups.
- Pages: production branch auto-deploys; for a gate, deploy from CI with
  `wrangler pages deploy` and disable automatic production builds.
