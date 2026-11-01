# Guided onboarding and account entry design

## Founder direction

The founder identified missing onboarding as the cause of the empty first-run Workbench, requested designed signup/login/onboarding screens, and required design, architecture, development, review, testing and user-journey checks. This extends the Account Success launch batch before publication. Source CI 450 verified the earlier metadata candidate; it does not cover this follow-up.

New accounts still resolve identity, tenant membership and an authorized personal work profile through the existing server APIs. They then land on `/workspace/setup`, retaining the requested domain/view as the return destination. Setup is inside the authenticated workspace and always offers an explicit way to explore the Workbench. It introduces no mandatory readiness gate, domain entitlement, tenant selector, client-authorized completion flag or new datastore. Returning users keep their direct work entry and can resume setup from the data banner, dashboard, context ribbon or empty connection view.

## Six delivery aspects

- **Design:** shared navy/blue entry layout; responsive form surfaces; readable fields and touch targets; password visibility; focused verification-code entry with paste and resend guidance; light/dark contrast; a three-step onboarding flow showing one step at a time.
- **Architecture:** business profile, connection authorization and projected records are separate facts. Existing Gateway/BFF ownership and tenant checks remain authoritative. A host connection does not certify data ingestion. Existing host-owned consent is reused through the connection drawer; the legacy cookie-authorized connector wizard is not reactivated.
- **Development:** the profile form saves through the existing start-workspace endpoint and confirms personal context plus a durable shared profile readback. Only verified owners/admins see shared profile editing. Connection status comes from the existing ecosystem service; the data step uses the existing admission/status APIs and retains zero, unavailable, forbidden and pending states distinctly.
- **Review:** setup return paths reject external/circular destinations; browser hints never grant membership or role; writes are guarded against duplicate submits; requests abort on teardown; no credentials are stored in the form or exposed in output. There is one data monitor on the setup route. The setup monitor does not refresh the surrounding page and reset navigation. Step buttons wait for restored navigation before accepting a click.
- **Testing:** required Web authority and affected onboarding/API suites, TypeScript, architecture/deployment contracts and browser accessibility/layout checks are recorded below. Release smoke now checks minimum field size and preserves the authenticated setup boundary.
- **User journey:** the local browser walks through signup failure/retry, code entry, profile-save failure/retry, host instructions, an unverified then verified connection, zero records then actual fixture records, resume after reload, login failure and password recovery. Each state has a visible next action. Backend fixtures are explicitly labeled; this is not live signup or source-ingestion proof.

## Verification

- Web authority gate plus affected onboarding/API suites: **917 tests across 66 files passed**. TypeScript passed.
- `node scripts/check-entry-design.mjs`: **11 layout/accessibility checkpoints** across desktop/mobile, light/dark auth, verification, profile, connection and empty-data screens. Signup and profile failures recover; code focus/paste, host modal keyboard dismissal, exact work return, reload/resume and login/recovery are exercised. No browser exceptions. Screenshots and machine-readable proof are generated under `/tmp/spine-entry-design` by default, outside the repository.
- All strict architecture boundaries and deployment policy checks passed. Ten release-entry/required-gate contracts passed.
- The Account Success product captures were regenerated from the actual component and remained byte-identical; the changed dashboard link and auth-only CSS do not change the populated screenshot.

The browser runner refuses non-local origins. It intercepts identity/service responses and never creates an account, verifies a real email, connects a real host or writes customer records. The actual new-account test remains at email verification awaiting the user's code. Production verification must separately confirm the deployed version, real auth entry, resumed setup and source-backed data; a successful build is not deployment completion.

## Publication

Promote the consolidated candidate through dev → staging → main only after the final source CI. Use the existing protected production release for gateway, Web and Marketing, preserving Marketing-before-Web builds and saved rollback versions/routes. No schema or route-owner changes are required. Record the exact final source and live verification on the promotion PR.

Trace: SPINE-UI → SPINE-CTX → SPINE-VERIFY → SPINE-OPS.
