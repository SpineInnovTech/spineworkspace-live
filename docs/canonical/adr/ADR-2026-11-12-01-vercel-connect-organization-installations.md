# ADR-2026-11-12-01: Vercel Connect as the credential system of record; organization installations

**Status:** Accepted (source); not yet published.
**Date:** 2026-11-12
**Decider:** Founder (session decisions of 2026-11-12: "Use managed Connectors from Vercel"; approve organization installations; new isolated Vercel `connect` service).
**Extends:** the 2026-11-09 per-user managed authorization model ([release support](../../evidence/2026-11-09/platform-production-release-support.md)). It does not reverse that decision's core rule: no personal credential becomes tenant-shared.
**Relates to:** [Vercel services with retained Cloudflare backends](../../operations/vercel-services.md), [integration chain readiness](../../evidence/2026-11-12/integration-chain-readiness.md).

## Context

Production read-only checks on 2026-11-12 showed that no customer has a working integration:
one Gmail connection from 15 Oct that never finished authorization, one Notion connect flow from
3 Nov that never completed, and no provider data in the canonical Spine since the 11 Oct
certification seed.

The credential broker has evolved three times:

| Stage | Broker | Outcome |
| --- | --- | --- |
| October | Composio connections | Replaced by per-user brokered access (2 Nov) |
| 2–9 Nov | Nango, tenant-shared then per-user | Legacy tenant-shared OAuth disabled in production on 9 Nov. The Loader has no webhook signing key, so callbacks are refused. Only the personal HubSpot lane can reach data |
| 2 Nov onward | Vercel Connect (per-user Notion, in Web) | Works only inside a Vercel deployment of `spineworkspace-live`; production Web runs on Cloudflare, so the 3 Nov Notion flow could not complete |

The `spineinnovtech` Vercel team already has 16 Connect connectors attached to the project.
`github/spineworkspace-live` is a Vercel-managed GitHub App. It already has an installation, and
it issues installation (app-subject) tokens. Vercel Connect keeps long-lived credentials and their
refresh. A token can be minted only by code running in a deployment of the attached project,
authenticated by that deployment's OIDC identity.

## Decision

1. **Vercel Connect is the credential system of record for integrations.** New provider work uses
   Vercel Connect. Nango code is frozen: it is not extended and is retired after the first Vercel
   Connect provider runs end to end in production.
2. **Organization installations are a second connection class**, beside per-user authorizations:
   - Only an owner/admin binds a provider installation (an app subject) to a workspace.
   - An installation reference never comes from the browser. It comes from operator configuration,
     and only the operator's own tenant may bind it. Customer organizations must complete an
     installation flow they start themselves. That requires Vercel's feature-gated
     `experimental_startInstallation` and is not yet built.
   - One installation feeds at most one workspace, across every tenant.
   - Bindings are versioned. Disable and enable change the version, so in-flight work holding an
     older version is refused. Provider-side revocation is uninstalling the GitHub App; Vercel
     Connect does not revoke GitHub installations.
3. **The credential-bearing step runs in a new, isolated Vercel `connect` service** in the
   `spineworkspace-live` project. It mints provider tokens in memory, runs the extractor and
   delivers normalized records. It stores nothing. It is separate from the frontends and from the
   `gateway` transport service.
4. **The Cloudflare Gateway keeps authority.**
   - It owns bindings, leases and resumable cursors (D1 migration 041).
   - It accepts the `connect` service only with a Vercel OIDC workload token: exact team issuer,
     a custom audience bound to `/internal/connect`, an allowlisted subject (project plus
     environment), and the project and team IDs. There is no shared secret.
5. **Pipeline admission is unchanged.**
   - Records enter the existing scoped admission path as `connector_sync` envelopes, carrying the
     workspace, the installation binding and `RecordIdentity`.
   - Envelopes are deterministic (no wall-clock values), so an unchanged source record replays its
     original canonical receipt instead of adding a version.

## Consequences

- One broker to operate. Provider OAuth apps are Vercel-managed where Vercel offers them, so
  there is no per-provider OAuth app to register for GitHub.
- The integration data plane spans two platforms by design. Vercel holds the credential; Cloudflare
  holds identity, authority, Pipeline and canonical truth. The only coupling is an OIDC-authenticated
  HTTPS call from Vercel to the Gateway.
- Production use needs the Vercel project's production deployment to run reviewed source. Today it
  serves `dev.spineworkspace.com` from a 5 Nov CLI deploy, so publishing to Vercel is a separately
  approved action.
- Customer-organization installs wait for Vercel to enable the installation API. Customer Zero
  (the operator's own GitHub organization) does not.
- Full sweeps re-read unchanged records. Correctness relies on deterministic envelopes. Event-driven
  deltas through Connect triggers are the next optimization.

## Not decided here

- Per-user data lanes for providers other than HubSpot.
- The installation flow for customer organizations.
- Retiring the Nango code and secrets. That waits for production proof.
- Moving the scheduled run to a private function target. That waits for Vercel Schedules function
  targets to leave beta.
