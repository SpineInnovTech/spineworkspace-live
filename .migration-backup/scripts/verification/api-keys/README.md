# Durable API key browser fixture

```sh
node scripts/verification/api-keys/run.mjs /absolute/path/to/output
```

Use the repository's pinned dependencies, Node 22 and installed Chrome. The runner copies the actual Platform app without environment files into its own disposable directory. Its credential-free environment and process/browser guards allow loopback requests only. All owned processes and the temporary SQLite database are removed on exit; the redacted receipt and screenshot remain.

The Console and BFF use the real Gateway key adapters and Tenants key owner with real SQLite transactions. Only the human-session transport is synthetic. A separate mounted Gateway test verifies the complete Worker ingress using a real fixture Ed25519 identity signature and native rate-limiter fixture.

Five browser groups cover issuance, once-only display after independent detail readback, key-authenticated workspace reads, cross-workspace denial, retained state after database reopen, no secret recovery after reload, explicit revocation and subsequent denied use, issuer-role change, and unavailable-owner recovery. No key plaintext is put in output JSON, screenshots, URLs or browser storage.

This is local source/fixture evidence. It does not apply a migration, configure a live identity provider, publish a service, or establish production readiness.
