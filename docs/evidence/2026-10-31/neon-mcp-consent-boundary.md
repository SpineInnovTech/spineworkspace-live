# Neon MCP consent boundary — 2026-10-31

## Source candidate

PR #723 changes the MCP Connector's browser consent identity hop to Neon Auth.
Only an email-verified session and an active, subject-linked D1 membership can
select the workspace during consent. The tenant claim narrows the membership
lookup; it does not create membership or grant tool access. The resource server
continues to require a separately issued, scoped OAuth token or an existing
trusted Gateway, Cloudflare Access, or API-key route. The shared verifier does
not accept a raw Neon identity token as resource authority.

The login and onboarding links use the configured workbench URL. Invalid link
configuration produces plain guidance instead of an unsafe link. Neon sign-in
requests carry the configured authorization-server origin.

## Local verification

- An isolated source checkout of the MCP Connector passed 399 of 399 Vitest
  cases across 25 test files. This includes consent, tenant membership,
  revocation, resource token use, and direct identity-token denial on MCP and
  continuity surfaces. The harness stubs an unrelated Coda writer.
- Strict TypeScript compilation of the affected Connector source and tests
  passed with the monorepo's Neon serverless version family.
- The prior candidate's CircleCI gate failed. Its logs were unavailable in
  this environment. The updated commit needs its own CI result.

No live host consent, tool invocation, deployment, or production outcome was
verified by this source-level proof.

## Rollout and recovery

Before publication, require a passing CI gate and review the configured
workbench and Neon issuer bindings for the target environment. After an
authorized release, verify the active Worker version, signup/onboarding
handoff, consent and code exchange with an actual host, scoped resource calls,
raw identity-token denial, membership revocation, and independent outcome
readback. Keep discovery separate from invocation approval.

If the released consent flow fails, use the existing Worker release recovery
process to restore the previously active version and independently verify the
active version and OAuth metadata. This change carries no database migration.

Trace: SPINE-AUTH → SPINE-CAP → SPINE-VERIFY.
