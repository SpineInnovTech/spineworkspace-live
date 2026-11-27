# OpenRouter OAuth (PKCE) as a BYOK connect method

**Date:** 2026-11-26 · **Relates to:** ADR-2026-11-16-05 (decision 4, implementation step 3)

## What it does

Platform → Intelligence → Models gains **Sign in with OpenRouter**. An organization owner or
administrator signs in on OpenRouter; OpenRouter mints an API key for their account; the key is
stored encrypted in the Platform's BYOK vault. The key never reaches the browser.

```
Browser (Platform UI)            Platform BFF                     Gateway                         OpenRouter
  PKCE verifier → sessionStorage
  redirect ─────────────────────────────────────────────────────────────────────────────────────▶ /auth
  ◀────────────────────────────────────────────────────── ?code= ─────────────────────────────────
  POST {code, code_verifier} ─▶ /api/v1/ai-models/openrouter/connect
                                  session + admin + origin + scope checks
                                  ─▶ /api/v1/model-credentials/openrouter/oauth
                                                                   owner/admin + workspace checks
                                                                   vault present? else 503
                                                                   POST /api/v1/auth/keys ─────────▶
                                                                   ◀──────────────── { key }
                                                                   vault.put (AES-256-GCM)
  ◀── { credentialRef, keyHint } ◀─────────────────────────────────
```

## Files

| Layer | File |
|---|---|
| Browser | `apps/platform/lib/openrouter-pkce.ts`, `apps/platform/components/intelligence/openrouter-connect.tsx` |
| Platform BFF | `apps/platform/lib/server/openrouter-connect.ts`, `apps/platform/app/api/v1/ai-models/openrouter/connect/route.ts` |
| Gateway | `services/gateway/src/openrouter-model-credential.ts`, `services/gateway/src/model-credential-vault.ts`, route in `index.ts` |

## Enabling it (needs approval — nothing below has been applied)

The Gateway wires a vault only when `MODEL_CREDENTIAL_KEK` is set. Until then the endpoint answers
`503 byok_vault_unavailable` **before** exchanging the code, so no orphan key is minted.

1. **Migration (D1 `DB`)** — requires explicit approval per AGENTS.md:

   ```sql
   CREATE TABLE IF NOT EXISTS model_credentials (
     credential_ref TEXT PRIMARY KEY,
     tenant_id      TEXT NOT NULL,
     workspace_id   TEXT NOT NULL,
     provider_id    TEXT NOT NULL,
     ciphertext     TEXT NOT NULL,
     iv             TEXT NOT NULL,
     key_hint       TEXT NOT NULL,
     source         TEXT NOT NULL CHECK (source IN ('oauth_pkce','manual')),
     created_by     TEXT NOT NULL,
     created_at     TEXT NOT NULL,
     revoked_at     TEXT
   );
   CREATE INDEX IF NOT EXISTS model_credentials_active
     ON model_credentials (tenant_id, workspace_id, provider_id) WHERE revoked_at IS NULL;
   ```

2. **Secret** — store a random 32-byte base64 KEK in Infisical (`iw-providers`) and bind it to the
   Gateway as `MODEL_CREDENTIAL_KEK` (e.g. `openssl rand -base64 32`).

## Open items

- The D1 + single-KEK adapter is interim; the ADR leaves vault technology undecided. The
  `ModelCredentialVault` interface is the seam for the real vault.
- Not yet built: reading/listing connected credentials, revocation UI, and wiring stored
  credentials into `createProviderCredentialResolver` so Twin routes execute with them.
- Tenant-wide vs per-user keys is still open (ADR "Not decided here"); this stores per workspace.
