#!/usr/bin/env node
// scripts/migrate-on-deploy.mjs: run from the host's build or release step, e.g.
//   "vercel-build": "node scripts/migrate-on-deploy.mjs && pnpm build"
//
// Applies database migrations only when this process is a real deploy build for
// an environment that owns its database:
//
//   not a deploy build (laptop, agent, plain `pnpm build`) -> skip
//   production                                             -> migrate
//   named staging / custom environment                     -> migrate
//   preview                                                -> skip unless MIGRATE_ON_PREVIEW=1
//                                                             (set it only once previews have their own DB)
//
// "Deploy build" requires CI=1 (or CI=true) AND a host marker. Host variables such as
// VERCEL_ENV alone are not enough: some CLIs write them into local env files.
// Check that your host sets CI during builds; if it does not, prefix the build command
// with CI=1. A laptop shell that exports CI=1 defeats this check, so the
// local guard (secrets-hygiene) must also refuse remote database hosts.
//
// Command: MIGRATE_COMMAND, else guessed from the repo (Prisma, Drizzle).
// Connection: uses DATABASE_URL_UNPOOLED / DIRECT_URL / DATABASE_URL_DIRECT when set,
// because migrations need a direct (non-pooled) connection. Never prints URLs.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const env = process.env;
const inCI = env.CI === "1" || env.CI === "true";

function target() {
  if (env.VERCEL) return { host: "vercel", t: env.VERCEL_TARGET_ENV || env.VERCEL_ENV };
  if (env.NETLIFY) {
    const c = env.CONTEXT;
    return { host: "netlify", t: c === "production" ? "production" : c === "deploy-preview" ? "preview" : env.BRANCH };
  }
  if (env.RENDER) return { host: "render", t: env.IS_PULL_REQUEST === "true" ? "preview" : env.DEPLOY_TARGET || "production" };
  if (env.CF_PAGES) return { host: "cloudflare-pages", t: env.CF_PAGES_BRANCH === (env.PRODUCTION_BRANCH || "main") ? "production" : "preview" };
  if (env.DEPLOY_TARGET) return { host: "custom", t: env.DEPLOY_TARGET }; // set by your own CI deploy job
  return { host: null, t: null };
}

function decide({ host, t }) {
  if (!host) return [false, "not a deploy build (no host marker)"];
  if (!inCI) return [false, `host marker for ${host} present but CI is not set; refusing (env file on a laptop?)`];
  if (!t || t === "development") return [false, `target "${t}"`];
  if (t === "production") return [true, "production"];
  if (t === "preview") {
    return env.MIGRATE_ON_PREVIEW === "1"
      ? [true, "preview with MIGRATE_ON_PREVIEW=1"]
      : [false, "preview (set MIGRATE_ON_PREVIEW=1 only when previews have their own database)"];
  }
  return [true, `environment "${t}"`];
}

function command() {
  if (env.MIGRATE_COMMAND) return env.MIGRATE_COMMAND;
  if (existsSync("prisma/schema.prisma") || existsSync("prisma.config.ts")) return "npx --no-install prisma migrate deploy";
  if (["drizzle.config.ts", "drizzle.config.js", "drizzle.config.mjs"].some(existsSync)) return "npx --no-install drizzle-kit migrate";
  return null;
}

const [run, why] = decide(target());
if (!run) {
  console.log(`migrate-on-deploy: skipping: ${why}.`);
  process.exit(0);
}
const cmd = command();
if (!cmd) {
  console.error("migrate-on-deploy: no MIGRATE_COMMAND and no known ORM config; refusing to guess.");
  process.exit(1);
}
const direct = env.DATABASE_URL_UNPOOLED || env.DIRECT_URL || env.DATABASE_URL_DIRECT;
if (!direct && !env.DATABASE_URL) {
  console.error(`migrate-on-deploy: no database URL for ${why}; failing the build.`);
  process.exit(1);
}
console.log(`migrate-on-deploy: migrating for ${why}${direct ? " (direct connection)" : ""}.`);
const res = spawnSync(cmd, {
  shell: true,
  stdio: "inherit",
  env: direct ? { ...env, DATABASE_URL: direct } : env,
});
process.exit(res.status ?? 1);
