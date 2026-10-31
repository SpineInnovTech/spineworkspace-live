# Neon Auth email signup and workspace handoff — source evidence

Date: 2026-10-31. Candidate: PR #721 (`fix/neon-email-otp-signup`). Trace: SPINE-AUTH → SPINE-UI → SPINE-OPS. This is source validation, not a production release receipt.

## Verified

- On the existing managed Neon Auth main branch, a new test account completed SDK email/password signup, email OTP verification, and `getSession` readback. A fresh process read the same current user, then sign-out and password sign-in produced a second readback. The local test session was signed out. This used a real email alias; the address, password, OTP, cookies and tokens are omitted here.
- A signed `/token` JWT verified locally against the branch JWKS, issuer and audience. The currently deployed Web `/api/auth/session` returned `401 credential_rejected` for that valid token. This shows the live application handoff remains unverified; the active Web bindings/version were not independently read back.
- Focused auth UI suite in an isolated setup with the repo-pinned Neon SDK: 10/10 pass. Cases include signup → OTP → requested workbench, opaque session token exchange, retry on failed exchange, verification return, password recovery routing and reset token removal, submitted email consistency, and missing-email guidance.
- Isolated TypeScript semantic check of the changed component and auth routes: exit 0. The prior PR head `005ce07` passed `ci/circleci: gate`; this follow-up head requires its own gate before source promotion.

## Rollout and independent acceptance

Promote only a reviewed, green candidate through the repository's CircleCI release workflow. Validate the exact production `NEON_AUTH_URL` and inlined `NEXT_PUBLIC_NEON_AUTH_URL` against the intended branch, Gateway membership projection, and vault-backed onboarding signing binding. Capture active Web/Gateway versions and route owners before upload. The on-demand pipeline must reach `approve-production` before it activates the immutable candidate; record the resulting versions, custom-domain snapshot and `spine-release-YYYYMMDDTHHMMSSZ-<SHA12>` tag and `release-receipt.json` artifact only after publication.

After activation, use a separate real account to verify marketing entry → signup → OTP → platform cookie → Gateway tenant/workspace membership → requested workbench, then sign out and sign in again. Verify any connected-host consent, capability grant, execution and independent readback separately. HTTP 200 and a green CI gate do not establish those outcomes.

## Rollback boundary

If live entry or session exchange fails, use the protected CircleCI rollback to restore the captured exact Worker versions and route snapshot. Preserve Neon Auth users and operational membership records for investigation. This PR does not change schema, auth policy, secrets, production Worker traffic or routes.
