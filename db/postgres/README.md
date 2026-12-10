# Bridge5 Vercel preview database

Run `0001_bridge5_private.sql` in the Supabase SQL Editor for the preview project. It creates the private Bridge5 schema and can be rerun. Keep `bridge5_private` out of Supabase's exposed API schemas.

Give the preview a dedicated PostgreSQL login with `USAGE` on `bridge5_private`, `SELECT, INSERT, UPDATE, DELETE` on its tables, and `USAGE` on its sequences. Set its password through a secure database administration session. Use the Supabase **Connect** panel's transaction pooler host and port with the dedicated login. The pooler username includes the project reference.

In Vercel project `nqf-system-pilot`, add the connection string as the sensitive environment variable `BRIDGE5_DATABASE_URL`. Select **Preview** and the branch `codex/bridge5-learner-flow`, then deploy that branch. Bridge5 configures certificate verification on the connection. See [Supabase's connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres).

Use freshly issued synthetic Bridge5 accounts to verify sign-in, baseline completion, practical review and a saved WIL draft after reload. The migration starts a fresh preview database. Existing ChatGPT Sites/D1 learner records remain in their current store. Moving those records requires a separate migration and reconciliation. Continue using the native D1 binding for local Sites review.
