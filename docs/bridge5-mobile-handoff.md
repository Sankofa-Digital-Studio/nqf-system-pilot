# Bridge5 integration verification

Run only after the non-device release gates in [Preview acceptance](preview-acceptance.md) pass. Keep the existing Bridge5 acceptance tracker, identifiers and run history. Record a new run against the final immutable integrated commit on each phone. This document is a handoff, not a completed physical-device result.

## Before handing out a phone

The release owner must provide the approved HTTPS build for this commit and synthetic accounts for two learners, a lecturer, an assessor and a provider. Keep credentials outside the tracker. Confirm database migrations on the designated test environment and check the health route. Record the device model, OS, browser version, mode, build, time in SAST and redacted evidence reference. Run Android Chrome and iPhone Safari separately, starting with regular tabs. Repeat in home-screen mode where supported. Do not mark Chromium emulation as phone evidence.

## Participant tasks

1. Sign in as learner A. Open the menu, choose WIL plan, pick a topic and type a unique test phrase. Save it while online. Close and reopen the page. Write down what you see.
2. Change the phrase, switch off Wi-Fi and mobile data, then try to save. Note the exact message. Keep the tab open. Reconnect, check the text and retry once. Reload and find the same topic. Record the phrase and any changes.
3. With a second disposable phrase, repeat the offline edit, then close and reopen the tab offline. Reconnect and record which phrase comes back. Do not use real work.
4. Visit Learning path, Evidence & feedback and WIL plan. Try Back, Forward, rotation, the keyboard and the menu. Open the baseline, answer two questions and save before leaving. Reopen it.
5. Log out, use Back, reload and try reopening offline. Reconnect and sign in as learner B. Record whether anything from A is visible. Repeat after the coordinator expires or disables a synthetic account. Share only redacted observations.

## Reviewer checks

| Existing case | Acceptance evidence |
| --- | --- |
| OFF-01 | A confirmed save must return after reconnect. The current worker provides a reconnect page. Unsaved text is in memory only. Durable offline editing across closure is unsupported. Keep the original offline queue requirement blocked. |
| SYNC-01 | Verify the marker was absent before the run and one learner/topic row contains it afterwards. Record the stable key privately. Repeated save must not create another row. The automatic queue race remains blocked because there is no offline queue. |
| NAV-01 | Controls must be reachable with the keyboard open and in both orientations. The menu closes after selection. Back and Forward restore the chosen learner section. |
| SEC-01 | After logout no history, direct route or offline response may reveal A’s private content. Verify the session is empty and protected requests require sign-in. |
| SEC-02 | Check the stated inactivity requirement, normal server expiry and deactivation separately. The historical simulated inactivity timer is not evidence of authenticated expiry. B must neither see nor submit A’s work. Test the same scenarios after backgrounding. |

For staff checks, verify that the lecturer sees only their cohort, the assessor sees assigned evidence and the provider sees aggregate counts. The historical simulated dashboards must be isolated from the private route and are not evidence of authenticated activity. Do not call the retired /api/pilot endpoint.

Record failures, missing prerequisites and retests in the existing tracker. Preserve prior entries and reference the build used in each retest. Do not approve release with unresolved privacy, data loss or duplicate-write defects.
