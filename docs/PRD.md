# Bridge5 product requirements — next release baseline

Status: engineering candidate, not approved for live learner onboarding. Issue #5 is the maintained decision and backlog record. Issue #8 owns hosted readiness; #9 owns the separately governed portfolio export.

## Goal and scope

A formative, role-scoped Systems Support learning and evidence workspace, with an explicitly isolated synthetic demonstration, accessible PWA entry, durable confirmed online saves and clear reconnection recovery. The pilot is not institutional accreditation, an official assessment, a qualification award or a statutory/funding submission. Keep all current learning outcomes, assessment history and provider approvals intact.

## Users and acceptance requirements

| ID | Requirement | Acceptance |
| --- | --- | --- |
| R01 | Learner baseline, retakes, progress and targeted support | Synthetic route regression plus hosted read-back, no prior attempt loss; baseline completion not an arbitrary score unlock. |
| R02 | Practical evidence, lecturer feedback and assessor assignments | Numeric cohort-only comparison signal; no automated penalty; only authorized parties see/review; access removal works. |
| R03 | Provider cohort totals | No cross-cohort records or learner-level disclosure. |
| R04 | WIL evidence and drafts | Versioned saves; stale conflicts visible; manual Markdown export retained; no external export without approval. |
| R05 | Identity and session controls | Server-owned identity; negative tests for role, expiry, revocation, second learner and logout; no private worker caching. |
| R06 | PWA | Public offline fallback; confirmed online save recoverable; no unsupported claim of durable unsaved edits or automatic queue. Preserve OFF-01 and SYNC-01 as open requirements until offline policy is approved. |
| R07 | Public simulation | Preserve existing four synthetic role journeys and navigation; client-local data only; no calls to retired /api/pilot or authenticated write endpoints; no real records, no formal claims. |
| R08 | Hosted operations | Isolated Preview binding, eight-table readiness, recovery drill, production parity, redacted monitoring, retention/deletion and account provisioning/recovery. |
| R09 | Governance | Dependency and secret gates, static asset integrity, complete regressions, both builds, reviewed exact SHA, approved provider instruments and decision trail. |
| R10 | Mobile acceptance | Existing case IDs OFF-01, SYNC-01, NAV-01, SEC-01, SEC-02 on physical Android Chrome and iPhone Safari on final build, with separate browser and installed-mode evidence. Run last. |

## Release sequence

1. Preserve branch history and current production; no force pushes. Inspect divergence and merge compatible feature work oldest first. Keep unresolved historical simulation in its original branch until the isolated adapter is proven.
2. Verify lint, type check, regression, security (fail on high/critical including dev), asset integrity, Vinext and Next builds and independent review. CI pass must refer to exact candidate SHA.
3. Confirm isolated Preview database and recovery; run hosted synthetic role acceptance. Keep preview and production separate.
4. Integrate into dev and fast-forward preview, then main only when engineering/hosted gates and owner approval allow. Record each exact SHA and deployment. Do not claim release completion until all required acceptance evidence exists; physical-device field acceptance runs last on the fixed approved build.
5. Retain tags/previous deployment as rollback; do not create a release tag for a blocked candidate.

## Priority and budget

No new paid services or subscriptions. Use existing GitHub/Vercel and authorized isolated database and synthetic accounts. P0: branch reconciliation and public simulation isolation; CI/asset/security gates; restore verified Preview and hosted role flows; preserve data and recovery; production parity. P1: monitoring, documented retention, account recovery, provider instruments and offline contract decision. P2: authorized portfolio integrations and polish. Last: physical-device matrix, retest and sign-off. Track evidence and actual status in Issue #5 and #8; do not label estimated work as completed.
