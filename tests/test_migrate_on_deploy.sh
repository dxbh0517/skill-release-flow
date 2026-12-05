#!/usr/bin/env bash
# shellcheck disable=SC2015,SC2086,SC2329  # ok/bad helpers never fail; runner strings split on purpose; trap-invoked cleanup
# Decision table test for skills/release-flow/assets/migrate-on-deploy.mjs.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd -P)"
m="$here/skills/release-flow/assets/migrate-on-deploy.mjs"
command -v node >/dev/null || { echo "skip: node not installed"; exit 0; }
t="$(mktemp -d)"; trap 'cd /; rm -rf "$t"' EXIT; cd "$t"
fail=0
expect() { # want(RAN|SKIP|FAIL) description env...
  local want="$1" d="$2"; shift 2
  local out rc
  out="$(env -i PATH="$PATH" MIGRATE_COMMAND="echo RAN" DATABASE_URL=postgres://x "$@" node "$m" 2>&1)" && rc=0 || rc=$?
  local got=SKIP; [[ $out == *RAN* ]] && got=RAN; [[ $rc -ne 0 ]] && got=FAIL
  if [[ $got == "$want" ]]; then echo "ok   $d"; else echo "FAIL $d (got $got: $out)"; fail=1; fi
}
expect SKIP "plain local build"
expect SKIP "laptop with pulled VERCEL_ENV=development" VERCEL=1 VERCEL_ENV=development
expect SKIP "laptop claiming production without CI" VERCEL=1 VERCEL_ENV=production
expect RAN  "vercel production build" CI=1 VERCEL=1 VERCEL_ENV=production
expect SKIP "vercel preview by default" CI=1 VERCEL=1 VERCEL_ENV=preview
expect RAN  "vercel preview opted in" CI=1 VERCEL=1 VERCEL_ENV=preview MIGRATE_ON_PREVIEW=1
expect RAN  "vercel custom environment" CI=1 VERCEL=1 VERCEL_ENV=preview VERCEL_TARGET_ENV=staging
expect SKIP "netlify deploy preview" CI=true NETLIFY=true CONTEXT=deploy-preview
expect RAN  "netlify production" CI=true NETLIFY=true CONTEXT=production
expect RAN  "own CI deploy job" CI=1 DEPLOY_TARGET=production
out="$(env -i PATH="$PATH" CI=1 VERCEL=1 VERCEL_ENV=production DATABASE_URL=x node "$m" 2>&1)" && { echo "FAIL no command should fail"; fail=1; } || echo "ok   no command and no ORM fails the build"
out="$(env -i PATH="$PATH" CI=1 VERCEL=1 VERCEL_ENV=production MIGRATE_COMMAND="echo RAN" node "$m" 2>&1)" && { echo "FAIL missing URL should fail"; fail=1; } || echo "ok   missing database URL fails the build"
exit $fail
