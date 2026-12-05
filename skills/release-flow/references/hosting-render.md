# Render

- Pre-deploy command runs after build and before the new version starts
  (available on paid instance types); migrations go there.
- Rollback from the dashboard to a previous deploy (code only).
- "Auto-deploy only after CI checks pass" setting, where available, gates
  production on GitHub checks.
- Preview environments from Blueprints (`previews:` in `render.yaml`) can create
  preview databases; check cost before enabling.
- Free Postgres instances expire after a period at time of writing; never use
  one for production data.
