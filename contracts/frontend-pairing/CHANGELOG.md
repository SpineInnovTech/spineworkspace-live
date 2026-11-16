# Frontend pairing contract — changelog

## 1.0.0 — 2026-11-16

- First version. Five ordered steps: beacon, ack, one-auth, one-access, connection-manifest.
- Every served step maps to an operation published in `spineworkspace-platform-contract.v2`.
  Checked offline against `services/gateway/src/platform-contract.json` and against the production
  catalogue on 2026-11-16 (57 operations served; all 27 referenced operations present).
- Three identity handoff modes recorded with their real status: `one-auth-session` served,
  `gateway-validated-identity-handoff` implemented and unconfigured, `one-auth-oauth-pkce` proposed.
- Three Gateway operations proposed, none served: frontend pairing record, Gateway-composed
  manifest, frontend host registry.
