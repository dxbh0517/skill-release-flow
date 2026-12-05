# Containers, VPS, Kubernetes, and unknown hosts

## Compose on a VPS

```bash
docker compose pull app
docker compose run --rm app <migrate command>     # fails → stop here
docker compose up -d --no-deps app
curl -fsS https://<host>/health
```

Keep the previous image tag; rollback = set the tag back and `up -d`.
Blue/green: two services behind a reverse proxy (Caddy, Traefik, nginx);
switch the upstream after the health check passes.

## Kubernetes

- Migrations: a `Job` (or Helm `pre-upgrade` hook) with `backoffLimit: 0`.
- Rollout: `Deployment` rolling update with readiness probes; canary with
  Argo Rollouts or Flagger if available.
- Rollback: `kubectl rollout undo deployment/<app>`.

## Unknown host

Answer these and design around the answers: Is there a step between build and
traffic? Can traffic be split? Can I go back to the previous artifact in under
a minute? Where do env/config changes live and when do they apply? Who can
deploy, and with which credential?
