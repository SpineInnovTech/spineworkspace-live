# IntegrateWise Continuity Bridge — Foundation
## Tasks (Audit & Validation Only)

> **Note:** This is a reference-architecture spec. It does not produce new code.
> Implementation tasks for the v3.7 punch list live in `external-customer-surface-completion/tasks.md`.
> The tasks below are **validation audits** to confirm the running system actually reflects the canon described in `requirements.md` and `design.md`.

- [ ] 1. Audit Spine canonical storage matches D1-only doctrine
  - Verify all product-plane services read/write Cloudflare D1, KV, R2, or Vectorize — not Supabase, CouchDB, or any external DB.
  - Confirm services/pipeline/src/spine/index.ts writes only to D1.
  - Run `node scripts/check-doctrine.mjs` — confirm Supabase ratchet trending downward from 2990.
  - **Verified 2026-06-19:** service source (services/**/*.ts) has zero Supabase references. Remaining 2990 count is in docs, packages/supabase/, and turbo log dumps.
  - _Requirements: 3.1, 3.6_

- [ ] 2. Audit credential wall — no plaintext, no token leak to model layer
  - Confirm Nango handles all OAuth flows; tokens encrypted at rest in connector store.
  - Grep services/iw-agent-runtime/, services/intelligence/ — confirm no raw token access from Twin / reasoning code paths.
  - _Requirements: 1.2, 1.5_

- [ ] 3. Audit Twin runtime is CF-native only
  - Confirm services/iw-agent-runtime/ runs entirely on CF DOs.
  - Grep for OpenWebUI / openwebui / Hermes / Agent Zero / VPS — confirm none in product code (only in superseded docs with banners).
  - _Requirements: 6.5_

- [ ] 4. Audit governance gate enforcement — no bypass token exists
  - Verify TenantBrainDO alarm() marks expired approvals and routes to governance review.
  - **Verified 2026-06-19:** alarm() marks status = 'expired', logs escalation, explicitly states "No execution bypass; follows HARD GATE." No bypass token, no tenant_class, no customer_zero gating exists in code yet.
  - Confirm no execution path runs without governance approval for any tenant.
  - _Requirements: 7.5, 7.6, 7.7_

- [ ] 5. Audit GOVERN service binding (known self-reference)
  - **Verified 2026-06-19:** services/intelligence/wrangler.toml binds GOVERN -> intelligence (self-reference in all 3 envs: dev/test/prod). This is because govern was merged into intelligence in v3.6 — there is no separate integratewise-govern worker.
  - Decision: document as intentional OR remove redundant self-binding. Do NOT repoint to a non-existent service.
  - _Requirements: 7 (governance implementation)_

- [ ] 6. Audit MCP layer at mcp.integratewise.ai
  - Confirm OAuth 2.0 endpoints respond at /.well-known/oauth-authorization-server, /oauth/token, /oauth/revoke.
  - Confirm tenant isolation enforced (rejects mismatched tenant_ids).
  - _Requirements: 10.1, 10.2, 12.2_

- [ ] 7. Audit Memory layer schema and access control
  - Verify conversational_memory, org_memory, personal_memory exist in D1 with tenant_id row scoping.
  - Confirm all writes go through memory.propose -> governance — no direct writes to org_memory.
  - _Requirements: 5.1, 5.2, 5.5_

- [ ] 8. Audit observability — logs, metrics, traces present per service
  - Verify each Worker emits structured logs and has observability enabled in wrangler.toml.
  - Confirm correlation IDs propagate across service boundaries (x-correlation-id header pattern verified in iq-hub.ts).
  - _Requirements: 12.3_

- [ ] 9. Audit security — hardcoded keys and credential exposure
  - **CRITICAL P0:** Verify gateway/src/lib/jwt.ts DEFAULT_PRIVATE_JWK status. The OAUTH_PRIVATE_KEY secret binding is commented out in gateway/wrangler.toml, meaning the hardcoded fallback key is active in production.
  - Cross-reference CANONICAL_STATE.md section 3.2 P0 security violations list.
  - _Requirements: 12.7_

- [ ] 10. Document drift surfaced by audits 1-9
  - For each finding, file an issue or add to external-customer-surface-completion/tasks.md if it requires implementation.
  - Key drift already identified: (a) no tenant_class plumbing, (b) GOVERN self-binding, (c) hardcoded JWT key, (d) Supabase env vars still in knowledge/wrangler.toml despite clean source.
  - _Requirements: all (drift detection)_
