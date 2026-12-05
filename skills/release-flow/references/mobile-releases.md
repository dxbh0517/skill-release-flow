# Mobile release flow

- Environments map to build variants: debug → local/preview API,
  internal/beta (TestFlight, Play internal testing) → staging, store release
  → production. The API URL comes from the variant, never a file a developer
  can forget to change.
- Server first: API changes must stay compatible with every app version still
  in use. Old app versions live for months; expand/contract on the API surface
  (additive fields, versioned endpoints) and a minimum-supported-version check.
- Over-the-air updates (Expo Updates/EAS Update, CodePush successors) are a
  release channel too: channel per environment, staged rollout, rollback by
  republishing the previous update.
- Store staged rollouts (Play percentage, App Store phased release) are the
  gradual rollout; halt them on crash-rate spikes.
- Signing keys and store credentials live in the CI/build service secret store
  and a password manager, never in the home directory or repo.
- iOS builds need macOS: a hosted macOS builder; budget its minutes separately.
