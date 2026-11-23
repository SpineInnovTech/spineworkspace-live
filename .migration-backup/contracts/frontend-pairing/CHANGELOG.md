# Frontend pairing contract — changelog

## 1.1.0 — 2026-11-16

- The manifest schema's `frontend.contractLock` accepts the lock exactly as `--print-lock` prints
  it. `profileVersion` and `source` were rejected, so every manifest built from the documented lock
  failed the schema. The validator now fails when the printed lock and the schema disagree, and the
  reference checks build their lock from `--print-lock`. Review finding on PR #828 (Codex, Vercel
  Agent).
- Organization choice. `headers.tenantPreference` records `x-tenant-id` as a hint, sent only on
  bearer steps, from a server-verified choice bound to the credential. The reference module accepts
  `tenantPreference` and sends it on the actor call and the manifest reads. Without it, an actor with
  several memberships gets `access_denied`, and the step detail keeps the Gateway code
  `TENANT_SELECTION_REQUIRED`. Review finding on PR #828 (Codex).
- The profile hash changes. A frontend pinned to 1.0.0 (`b840b83d…3992`) fails the lock check until
  it re-syncs its lock and reference module. The unpublished Lovable draft is one of them.

## 1.0.0 — 2026-11-16

- First version. Five ordered steps: beacon, ack, one-auth, one-access, connection-manifest.
- Every served step maps to an operation published in `spineworkspace-platform-contract.v2`.
  Checked offline against `services/gateway/src/platform-contract.json` and against the production
  catalogue on 2026-11-16 (57 operations served; all 27 referenced operations present).
- Three identity handoff modes recorded with their real status: `one-auth-session` served,
  `gateway-validated-identity-handoff` implemented and unconfigured, `one-auth-oauth-pkce` proposed.
- Three Gateway operations proposed, none served: frontend pairing record, Gateway-composed
  manifest, frontend host registry.
