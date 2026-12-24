# Bridge5 preview acceptance

Use [issue 8](https://github.com/Sankofa-Digital-Studio/nqf-system-pilot/issues/8) for release evidence and [issue 5](https://github.com/Sankofa-Digital-Studio/nqf-system-pilot/issues/5) for reconciliation. The draft release remains on hold while the hosted database is unavailable.

1. Match the immutable deployment to the reviewed Git SHA. Record the preview alias and time. A populated connection setting is insufficient. Check only the health route before any hosted user journey.
2. Require HTTP 200, a no-store response and the exact ready status. A redirect, login page, missing table, timeout or 503 stops the hosted exercise. Record only the safe status and diagnosis category. Keep credentials, records and raw logs private.
3. Confirm the isolated Preview project, pooler and migration owner. Compare the private schema with the migration under db/postgres. Confirm recovery and rollback before changing a database. Never reuse the production target to clear a preview failure.
4. With issued synthetic accounts, exercise an eight-question baseline, save and resume, an incomplete retake, stale WIL conflict, lecturer review, assignment and removal of assessor access and provider counts. Check that other cohorts see no learner detail. Reconnect offline and confirm that no private workspace was cached.
5. Capture redacted outcomes per role and attach them to the exact build. Re-test any failure after a new deployment. Require provider approval for formal assessment separately from the engineering checks.

The in-memory [regressions](../tests/bridge5-progress.test.cjs) prove local behaviour only. They run the actual route handlers against disposable SQLite data. They cannot establish that hosted Postgres, credentials, backups or deployment protection work.
