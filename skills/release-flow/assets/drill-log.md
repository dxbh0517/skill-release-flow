# Rollback and restore drill: <project>, <YYYY-MM-DD>

| Step | Target | Started | Recovered | Duration | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Code rollback one deployment | production (quiet hour) | | | | | command used: |
| Roll forward again | production | | | | | |
| Env var change + redeploy | preview / staging | | | | | did rollback restore it? |
| DB restore to scratch branch/instance (T-1h) | scratch | | | | | smoke test result: |
| Off-provider dump restore | local container | | | | | row counts: |
| Cleanup of scratch resources | | | | | | backup branches deleted? |

## What surprised us

-

## Follow-ups

- [ ]

Next drill due: <date + 3 months>
