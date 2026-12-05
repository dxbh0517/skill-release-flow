# skill-release-flow

Gated promotion, staging, gradual rollout, rollback, expand/contract migrations, rehearsed drills.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Design the path from merged code to production and back - promotion gates, an optional staging environment, gradual rollout, instant rollback, database migrations that run in the deploy using expand/contract so rollback stays safe, off-provider backups and a rehearsed rollback/restore drill. Detects the host (Vercel, Netlify, Cloudflare, Fly, Render, container/VPS), the ORM and the current build/migrate commands, and finds ordering hazards such as migrations that run before the production gate or on preview builds.

Goal: production changes only through one path, every step of that path can be undone, and the undo has been tried.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-release-flow

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh release-flow

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-release-flow
ln -s "$PWD/skill-release-flow/skills/release-flow" ~/.claude/skills/release-flow   # Claude Code
# or ~/.agents/skills/release-flow, ~/.cursor/skills/release-flow, ~/.codex/skills/release-flow
```

## Triggers

Use when the user says "set up staging", "run migrations on deploy", "zero-downtime migration", "how do I roll back safely", "canary / rolling release", "expand and contract", "rollback drill", "restore drill", "we're moving hosts", or "is our release process safe".

Not for opening, merging and deploying one specific change (ship), hooks and CI (quality-gates), or which data each environment uses (environment-model).

Works alongside [ship](https://skills.dxbh.dev/skills/ship), [quality-gates](https://skills.dxbh.dev/skills/quality-gates), [environment-model](https://skills.dxbh.dev/skills/environment-model), [secrets-hygiene](https://skills.dxbh.dev/skills/secrets-hygiene) if installed; it does not need them.

## Requirements

- `git`
- `sh`
- `node (for the migrate template)`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

`scripts/detect-stack.sh` prints providers, never credentials. `assets/migrate-on-deploy.mjs` runs migrations only in production or staging builds unless you opt previews in, and never logs the database URL.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
