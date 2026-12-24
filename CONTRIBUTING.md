# Contributing to Bridge5

Check existing issues and draft pull requests first. Use synthetic records. Keep temporary work on a short-lived branch based on dev. Review open requests in creation order and respect release holds. Send accepted changes through dev and preview before main. Confirm the reviewed SHA, keep a rollback path and tag an approved production release with an annotated version tag. Retire accepted temporary branches after verification.

Use Node 22.13 or later and run the checks in a clean checkout without hosted credentials.

```sh
npm ci
npm run lint
node --test tests/*.test.cjs
npm exec -- tsc --noEmit --incremental false
npm run build
VERCEL=1 NEXT_TELEMETRY_DISABLED=1 npm exec -- next build
npm audit --audit-level=high
```

Compare public asset references with the case-sensitive filenames. Report test counts, skipped checks and evidence of offline privacy. Review database or role changes separately. Keep the changelog in sync with package.json.
