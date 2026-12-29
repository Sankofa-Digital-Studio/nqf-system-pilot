# Bridge5 hosted PostgreSQL boundary

Use [Preview recovery](../../docs/preview-recovery.md) and [acceptance](../../docs/preview-acceptance.md). The historic learner-flow instructions used a branch-specific binding; do not reuse it without confirming the isolated target.

- Compare the approved Preview project and pooler with the intended Vercel environment. Never bind Preview to production, nor use an unrelated project.
- Use a dedicated least-privilege PostgreSQL login: schema USAGE, required table SELECT/INSERT/UPDATE/DELETE and sequence USAGE only. Keep the private schema out of exposed API schemas; manage secrets only in the provider dashboard. Strict TLS remains required.
- Apply the reviewed idempotent SQL only after database identity, backup and rollback are confirmed. A new empty database cannot establish recovery of prior records.
- Keep D1 local fixtures and hosted PostgreSQL separate. Any migration of existing records requires an owner-approved migration and reconciliation.
- Require HTTP 200 ready on the immutable deployment and branch alias, then run synthetic role tests; capture only redacted results.
