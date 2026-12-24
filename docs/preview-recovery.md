# Bridge5 Preview recovery

Use [issue 8](https://github.com/Sankofa-Digital-Studio/nqf-system-pilot/issues/8) for the release decision.
Record the exact commit, deployment ID, UTC time, safe response and test counts.
Keep provider references, connection strings and access links out of public issues.

## Identify the failure

1. Confirm the Git SHA and Preview environment in Vercel. Verify both the immutable deployment and its branch alias. Use an authorised session and request /api/health without following redirects. A login page provides no database evidence.
2. Look for the sanitized health error in the deployment logs immediately. Record only its error category, configured flag and timeout flag. XX000 alone cannot distinguish a paused database from other provider failures.
3. Match the verified Preview project in the provider console. Check availability before editing TLS, configuration or schema. If the project is paused, resume that project only. If the account is at capacity, obtain an explicit owner decision before displacing another project or accepting a charge.
4. With read-only metadata, compare all eight private tables, keys and indexes with db/postgres/0001_bridge5_private.sql. Verify the server role, schema usage and effective permissions. Never run the local D1 scripts against hosted PostgreSQL. Never run a migration inside the health route.

## Recover and verify

Resume the same target first. Preserve strict TLS and the existing secret. If a separate empty Preview is approved, create it in isolation, apply only the reviewed PostgreSQL migration, and verify privileges before connecting it. Label any empty replacement clearly. Repoint only the approved Preview branch and retain a rollback path. A clean database cannot establish historical data recovery.

Run node scripts/check-preview.mjs with BRIDGE5_PREVIEW_URL set to the verified deployment origin. For protected Previews use an existing approved Vercel automation bypass secret through VERCEL_AUTOMATION_BYPASS_SECRET or run the equivalent checks in an authenticated session. Never put credentials in the URL. Recheck the fixed deployment and its alias over time. A healthy response is exactly HTTP 200, application/json, no-store and {"status":"ready"}. Confirm that the public shell, manifest and worker return 200, signed-out session has a null identity, learning returns 401 and the retired pilot returns 410. Stop before hosted user tests if any check fails.

Follow [Preview acceptance](preview-acceptance.md) using issued synthetic accounts. Check restore evidence separately. Before a configuration change, preserve the old binding in the secret store. For a failed change, remove the new branch override or restore the previous binding, redeploy only the affected Preview and recheck it. Do not delete data or move production. Keep a failed candidate on hold.

## Workflow rollout

The PR greeting formerly used pull_request_target. The candidate keeps only issue greetings. The default branch governs this event. Check a newly opened pull request after the approved default-branch release and ensure ordinary quality checks still run. Do not loosen repository Actions policy.
