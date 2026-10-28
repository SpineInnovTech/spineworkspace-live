# Marketing and onboarding UX continuation

User direction: continue the recent sessions and prioritize enterprise frontend quality, concise screens, clear actions and no internal mapping labels. This change covers `apps/marketing` and the current authenticated onboarding entry in `apps/web`.

## Continuity and scope

Recovered the earlier marketing session's 19-file patch from its private transfer artifact. SHA-256: `829af07a31876c6b46214789dc27f60d4eaccbf4582916b812a98ec44c405dcf`. It applied cleanly to the current worktree, based on `origin/dev` at `db75876a917ce58c59ae4653d26d540fb0f9fdfd`, plus local Workbench commits `ab2f0d623` and `4e3336a27`.

Retained the recovered fixes for solution-host evaluation links, header keyboard behavior, mobile navigation, pricing controls, preview grids, reduced motion, skip-link focus and text contrast. Replaced the recovered moving platform strip with five static links: repeated inert copies would have looked clickable while ignoring clicks. The unused shared marquee change is omitted.

The unpublished onboarding/backend commits from other sessions are still unavailable in this checkout. This continues the actual routed frontend without claiming those changes are integrated.

## Resulting journey

- Homepage keeps the current positioning headline and demonstrates one illustrative account review: two pieces of evidence, a Twin suggestion and human review. Removes internal entity vocabulary and the unsupported verified-access claim. Four platform cards form one balanced row on desktop.
- Evaluation starts with a short introduction and visible form. Next steps sit alongside it on desktop and follow it on mobile. Optional responsibility/tools fields use a keyboard-accessible disclosure. Query preselection remains editable, submission payloads remain unchanged, and success still requires an accepted response.
- Solution-host links reach the configured product origin rather than being redirected back to the same solution door. Existing app signup return/domain parameters are preserved.
- Authenticated onboarding shows the selected workbench, authorized organization context, owner-only operating-model controls and industry. Successful persistence displays a live opening status with a fallback link; it no longer flashes an unrelated host-connection setup screen.
- Save errors preserve selections and allow retrying the save. Membership-loading errors retain their separate recovery action. Signup/login have a compact mobile brand header, one form frame and the corrected Spine InnovTech name.
- Marketing declares CSS layer order before the shared foundation import so foundation defaults cannot override border utilities. Onboarding helper copy uses a darker text color, with a separate dark-mode value.

## Boundaries

Descope, server-verified sessions, tenant membership, permitted role options, profile persistence/readback and owner-only organization settings remain the existing authorities. No backend contracts, databases, credentials or deployment settings change.

Local browser checks use synthetic organization/profile responses and an isolated mock gateway. Inquiry requests are intercepted with failure/accepted fixtures; they do not send real inquiries. The local signup environment has no configured identity provider, so browser proof covers its truthful unavailable state and auth shell; live identity-provider signup is not certified.

## Verification

Results and screenshots are saved under `/workspace/marketing-onboarding-evidence/`. Final counts are recorded with the completion entry below. Automated accessibility checks are scoped evidence, not a production accessibility certification.

Initial checks caught missing local marketing dependencies, stale source/preview assertions, low-contrast onboarding text and the foundation border precedence issue. Restored the four declared Radix dependencies at lockfile versions into an isolated local dependency directory, without changing package manifests or the lockfile. Corrected the presentation assertions and UI issues before final verification.

No deployment, production writes, migration or external message was performed.

## Completion checks

- Marketing: 389 tests across 18 suites pass (`middleware.test.ts`, `lib/*.test.ts`).
- Web: 59 tests across five onboarding, Descope-flow and marketing-entry suites pass. Coverage includes all configured domain entries, owner/member differences, saved-profile readback, return routing and retrying a failed save without losing industry.
- Both applications pass TypeScript. Scoped web ESLint, architecture boundaries and `git diff --check` pass.
- Marketing browser suite: 29 distinct checks pass across the initial run and targeted final rerun. The initial run had 26 passes, one stale preview selector and one solution-to-form visibility timeout; the corrected selector, affected Human Resources journey and new submission-retry test all pass in the final run. The suite includes all 13 real solution Host-header journeys, mobile navigation, keyboard pricing controls, responsive bounds, metadata and reduced motion.
- The suite's 22 public-route axe checks pass. Final desktop/phone axe and overflow checks separately cover the changed homepage and evaluation page.
- Onboarding Chromium checks at 1440, 390 and 320 pixels pass with no horizontal overflow or scoped axe violations. Also verified failed-save recovery, keyboard retry, saved transition, member-only presentation and membership-load retry. Signup's unavailable-provider state passes scoped axe. No browser page errors in these checks.
- Screenshots inspected: `marketing-desktop.png`, `marketing-mobile.png`, `evaluation-desktop.png`, `evaluation-mobile.png`, `onboarding-desktop.png`, `onboarding-mobile.png`, `onboarding-small-mobile.png`, `onboarding-opening.png`, `onboarding-save-error.png`, `onboarding-member.png` and `signup-mobile.png` in the local evidence directory. Organization/profile data is synthetic.

The earlier session's test counts were not reused as proof; the counts above come from this worktree. Local dependency restoration and the missing identity-provider configuration remain environment limitations, not production acceptance.
