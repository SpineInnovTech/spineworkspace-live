# Signup diagnostics and authenticated Console entry

This increment repairs the test sign-in journey without changing identity providers or production configuration.

## Behavior and boundaries

The installed Neon Auth adapter converts some specific signup errors into a generic validation error. The signup request now uses the SDK's supported per-call fetch override, preserving the provider code while retaining request/session success hooks. A fixed whitelist maps known codes to safe guidance. Raw messages, submitted identity, credentials and unknown codes are never reflected. The user subsequently reported successful sign-in; test D1 independently contained one verified workspace and an active owner membership.

Console sign-in now carries one fixed local handoff target. Web resolves that target to the configured Console origin after authoritative identity and membership verification. The handoff cannot provision an organization, does not use the workbench QA identity path, and does not put credentials or browser-authored tenant authority in the destination. Console independently verifies its shared session. Existing business-frontend/workbench destinations and unfinished profile state retain their meaning.

Overview and workspace setup expose the full Integration Console. Connection setup remains a platform function; this change does not rebuild a business frontend.

## Verification

- Signup, navigation and session mutation tests: 24 passed on Node 22.19.0, including the installed SDK's raw and normalized errors, unknown-code redaction, success hooks and request credentials.
- Auth handoff/onboarding suites: 89 passed. Fixed target/origin validation, authoritative membership denial, tenant selection and original workbench destination behavior are covered.
- Web and Platform typechecks passed; changed feature files lint clean.
- Browser fixture on the actual signup app returned the previously hidden HTTP 422 existing-account code, displayed the correct sign-in guidance, and made zero live signup requests.
- Actual local handoff routes returned a sign-in redirect for each supported unauthenticated target and HTTP 400 for external or additional target parameters. The Console sign-in link contained the fixed handoff.
- Independent source review found no actionable redirect, membership, QA-bypass or return-path issue.

These checks do not prove a second user's browser consent or a completed provider data workflow. The user reported successful login before the final handoff change; actual cross-host cookie-sharing acceptance remains distinct from the route contract tests.

## Rollout and rollback

Configure the server-only Console origin explicitly. HTTPS is required except for loopback in nonproduction. A missing or invalid origin returns unavailable rather than guessing a destination. The local test pair uses the Development identity service and hosted test D1. Its shared ephemeral session-signing key was preserved through a local server restart and was never persisted or printed.

No production identity configuration, deployment, DNS, credential rotation or provider account mutation occurred. Reverting the source restores the prior entry behavior; no schema migration is required by this auth change. Remove the local Console-origin setting if reverting the handoff.

Trace: SPINE-AUTH → SPINE-UI → SPINE-ECO.
