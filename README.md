# Bridge5 Systems Support pilot

Bridge5 is a local review implementation for formative IT Systems Support practice. The pilot uses four selected outcomes from [SAQA 48573](https://regqs.saqa.org.za/showQualification.php?id=48573). Staff use issued Bridge5 accounts. The provider supplies approved instruments and authorises formal assessment separately.

## Run the local review

1. Use Node 22.13 or newer and install the locked packages with `npm ci`.
2. Run `npm run dev -- --host 127.0.0.1`. Vinext starts a Cloudflare development worker with the existing `DB` binding.
3. Apply `db/migrations/0003_bridge5_learning.sql` and `db/migrations/0004_bridge5_activity_drafts.sql` in order to that local D1 store. For the default development configuration, use `npx wrangler d1 execute site-creator-d1 --config scripts/wrangler.bridge5.local.json --local --persist-to .wrangler/state --file db/migrations/0003_bridge5_learning.sql` with the local config that declares the `DB` and placeholder database ID `00000000-0000-4000-8000-000000000000`. Repeat the command with `--file db/migrations/0004_bridge5_activity_drafts.sql`. Use the same persistence directory for Vinext and Wrangler.
4. Prepare a private JSON record with `email`, `name`, `password`, `role` and `cohort`. Use a unique generated password of at least 16 characters. Pipe the record into `node scripts/provision-bridge5.mjs` and apply the generated SQL to the same database. Keep plaintext and generated SQL outside version control. Provide credentials through the programme's approved channel.
5. After a lecturer releases formative feedback, open the reviewed practical and assign an active assessor from the same cohort. You can remove that access from the same screen. Disable accounts by setting `active=0` to revoke access immediately.

## Public demonstration

Visit `/demo` to explore four explicitly fictional roles, local learning and review controls. Synthetic controls use a browser-only state key, never the authenticated API or retired `/api/pilot`; no real data, official assessments, mentor signatures or funding submissions. Private sign-in is a separate route. Use only disposable synthetic entries.

## Access and progress

- Learners access their own activities, scores, coverage and WIL drafts. The signed-in session determines the learner ID.
- Lecturers review practical submissions in their cohort. Assessors see practical submissions explicitly assigned to them. Providers see aggregate baseline counts in their cohort.
- The baseline presents two questions per section. Next section saves progress. Save and exit keeps incomplete work private, and Resume continues at the first unanswered section. All eight questions must be submitted. This is a completion gate. Scores guide feedback and leave further activities open. The badge counts activities whose latest graded score is below 85%.
- Scores of 100% need no follow-up. Scores of 85–99% receive correction only. At 75–84%, practice is optional. Below 75%, the learner gets a targeted exercise and can continue with study.
- Open-ended practical evidence awaits human marks. Exact matching evidence is a lecturer review signal. It carries no automated consequence.
- WIL plan suggestions use study coverage, reviewed practical work and feedback. The next-step link opens that module, and the learner can insert an outline for a chosen evidence format. Saved drafts are private. If another tab saves first, Bridge5 keeps the newer saved version and lets the learner compare it with their edits. Markdown downloads are manually initiated. Plan each later destination's schema, sharing consent, approval and status feedback before enabling transfer.

## Future WIL hand-off

| Destination | Candidate evidence | Review before transfer |
| --- | --- | --- |
| Career Bud | Learner-chosen artefact title, skills demonstrated, short description and redacted showcase or proof-of-concept link | Confirm the learner has opted in and can preview the placement-facing profile. |
| QCTO Graduate Learner Professional application | Qualification reference, outcome mapping, evidence description, provenance and reviewer status | Confirm the receiving programme's accepted format and authorised evidence review before marking an item ready. |

Start by agreeing a versioned evidence schema with both teams. Keep learner identity mapping separate from evidence content and use a destination-specific approval or consent record. Pilot a single redacted draft with each destination, then verify that re-sending does not create duplicates and that learners can see the outcome. Raw assessment answers, remediation details and private learning reflections remain in Bridge5.

## Progress regression check

Run `node --test tests/*.test.cjs` from the checkout. The suite includes progress, adapter, Preview, cache, static-assets and source-secret checks. CI also requires `npm audit --audit-level=high`. It upgrades synthetic records from the prior migration and checks that grades, feedback, coverage, staff access and WIL drafts survive. It also checks retakes and stale draft writes without changing the local pilot database.

## Planning and decisions

Read the [product requirements and release sequence](docs/PRD.md), [mobile handoff](docs/bridge5-mobile-handoff.md) and [PostgreSQL operational boundary](db/postgres/README.md). The active roadmap and backlog remain in Issue #5; physical testing occurs after the non-device gates.

[Bridge5 planning review and history](https://github.com/Sankofa-Digital-Studio/nqf-system-pilot/issues/5) is the maintained planning record. It links the historical versions and tracks verification and updates outside the code tree.

## Hosted pilot and installation

GitHub Actions checks the Vinext and Next.js builds. `dev` is the integration branch, `preview` is the Vercel release candidate, and `main` is the production source. `/api/health` returns HTTP 200 when the required learner tables can be queried, or 503 when the workspace is unavailable. `/api/pilot` deliberately returns HTTP 410.

Vercel uses a private PostgreSQL schema. Apply `db/postgres/0001_bridge5_private.sql` to the designated project and configure the server-only `BRIDGE5_DATABASE_URL` in the intended Vercel environment. Use an isolated preview database and synthetic accounts to verify sign-in, saving and resuming, lecturer review, and assessor access. Local Vinext uses D1.

Install Bridge5 from a supported browser’s home-screen menu. Offline, Bridge5 shows a reconnect screen and may serve public static assets. Learner APIs and workspace pages require a connection. Resume from the last confirmed save after reconnecting.

## Local feedback webhook pilot

Start with a disposable local development checkout and provision only synthetic accounts and submissions. Follow the local review setup above, then install the pilot trigger into that same local D1 store.

```powershell
npx wrangler d1 execute site-creator-d1 --config scripts/wrangler.bridge5.local.json --local --persist-to .wrangler/state --file db/bridge5-webhook-pilot.sql
```

Set `BRIDGE5_WEBHOOK_PILOT` to `synthetic-local` and set `BRIDGE5_WEBHOOK_SECRET` to a random test secret of at least 32 characters in both terminals. Start the mock in one terminal and the sender in another. For the sender, pass the D1 `.sqlite` file created under `.wrangler/state` by the migration. The receipt database is separate.

```powershell
node scripts/bridge5-webhook-pilot.mjs mock .wrangler/pilot-receipts.sqlite
node scripts/bridge5-webhook-pilot.mjs send <path-to-synthetic-d1-sqlite-file> --watch
```

Release practical feedback through the local lecturer interface. The sender reports the delivery outcome by event ID. The mock stores one receipt per event ID, including when the sender retries after losing an acknowledgement. Stop both processes and discard the disposable databases when finished. Keep the pilot trigger outside the normal migration chain.

The command in the progress regression section also runs the signed localhost delivery test. That test calls the actual learning and session route handlers against a disposable in-memory D1-compatible database and makes real HTTP requests to the signed mock.

## Pilot boundary

The signed-in workflow uses separate tables from the original synthetic operational records. The former role-switching API now returns a retirement response. Stakeholder materials and provider manifests remain supporting pilot material. Review the existing synthetic material before using it with a live audience. Prepare production account recovery and assignment administration, monitoring, retention and provider-approved assessment instruments before live learner onboarding.

The lecturer guide is available in [Markdown](docs/bridge5-lecturer-guide.md).

## Build and recover a Preview

GitHub holds the source, migrations and tests. The local development server reads
the D1 binding from scripts/wrangler.bridge5.local.json. Its placeholder ID is for
local use only. Vercel builds Next.js with the PostgreSQL adapter. No external
site project or chat session is required. See [contributor checks](CONTRIBUTING.md)
and the [Preview recovery procedure](docs/preview-recovery.md). Keep the database
URL in the hosting provider's server-only secret store.
