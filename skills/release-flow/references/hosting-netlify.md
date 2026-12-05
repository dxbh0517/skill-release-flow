# Netlify

- Deploys are atomic; rollback = publish an older deploy (UI, or
  `netlify api restoreSiteDeploy`). Lock auto-publishing to stop new production
  deploys from going live until you publish them (a manual gate).
- Deploy contexts (`production`, `deploy-preview`, `branch-deploy`) scope env
  vars and build commands in `netlify.toml` `[context.<name>]`.
- No release phase: migrate in the production context's build command with
  expand-only migrations, or from CI before triggering the production build hook.
- Branch deploys of a `staging` branch give a free staging environment with its
  own context variables.
- Split testing splits traffic between branch deploys; it is not a canary of
  the same branch, so use it carefully.
