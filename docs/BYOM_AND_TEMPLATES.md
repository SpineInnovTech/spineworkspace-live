# BYOM & Templates (BYOT)

**BYOM** = Bring Your Own Model (tenant-supplied AI provider/model/keys).  
**BYOT** = Bring Your Own Templates (tenant-supplied email, doc, prompt, workflow, report, notification templates).

---

## 1. BYOM (Bring Your Own Model)

### Implemented

| Item       | Location                                                                                     | Notes                                                                                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Schema** | `sql-migrations/009_spine_ssot.sql`                                                          | **tenant_ai_config**: tenant_id, model_provider (openai \| anthropic \| custom), model_name (default gpt-4o), model_version, api_endpoint, **api_key_vault_ref**, embedding_model (default text-embedding-3-small), updated_at. |
| **RBAC**   | `apps/web/src/components/admin/types.ts`, `rbac-manager.tsx`, `mock-data.ts`                 | Permission **byom_manage** — super_admin can manage BYOM; other roles false.                                                                                                                                                    |
| **UI**     | `apps/web/src/components/intelligence-drawer.tsx`                                            | BYOM banner: “Connect OpenAI, Anthropic, or self-hosted models” with **Configure** button (no API wired yet).                                                                                                                   |
| **Docs**   | `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `docs/architecture/ARCHITECTURE.md` | **BYOK** (Bring Your Own Key) for AI tools: tenant/user can supply own API keys for AI providers.                                                                                                                               |

### Not yet wired

- **Runtime:** Think/Intelligence/Knowledge use **env-level** keys (e.g. OPENROUTER_API_KEY, OPENAI_API_KEY), not **tenant_ai_config**. No per-tenant model or key resolution from DB.
- **Configure flow:** “Configure” in the drawer does not call an API to read/write tenant_ai_config; no settings page or vault integration for api_key_vault_ref.
- **Embeddings:** Knowledge embedding service does not yet read tenant_ai_config.embedding_model or tenant API keys.

### Recommended next steps

1. Add **GET/PATCH /api/v1/tenants/:tenantId/ai-config** (or under BFF/tenants) to read/update tenant_ai_config (mask api_key_vault_ref in GET).
2. Resolve AI provider in Think/Intelligence/Knowledge: if tenant_ai_config exists for tenant, use that provider/endpoint/key ref; else fall back to env keys.
3. Wire **Configure** in the drawer to a settings page that calls that API; optionally integrate vault for api_key_vault_ref.

---

## 2. Templates (BYOT — Bring Your Own Templates)

### Implemented

| Item              | Location                                           | Notes                                                                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Schema**        | `sql-migrations/flow-a/040_create_ssot_schema.sql` | **templates** table: org_id, key, name, **type** (email \| doc \| prompt \| workflow \| report \| notification), description, body, config (JSONB), is_active, version. UNIQUE(org_id, key). RLS enabled.                                |
| **Think actions** | `services/think/src/actions.ts`                    | **ACTION_TEMPLATES** (code-level): situation_key → suggested actions with parameters_template; used for situation→action mapping, not DB templates.                                                                                      |
| **Product/UI**    | Various                                            | “Template” as document type (e.g. Success Plan Template, QBR Deck, NDA Template); page templates (Landing, Standard, Pricing); workflow “custom (BYOM)” option; SKU features like pipeline_templates, campaign_templates, qbr_templates. |

### Not yet wired

- **API:** No REST or BFF endpoint to list/create/update/delete rows in **templates** (040 table uses org_id; live may use tenant_id elsewhere — align org vs tenant if needed).
- **Usage:** No service (e.g. brainstorm, workflow, email) reads templates from DB for “bring your own” email/doc/prompt/workflow/report/notification.
- **Old repo spec:** In **integratewise-ai-workspace-temp**, `schema-discovery.md` describes **BYOT** (Bring Your Own Template): mapping, sync-back, template types — useful reference for API and product behavior (see `docs/TREASURE_EXCAVATION_MICRO.md`).

### Recommended next steps

1. Align **org_id** in 040 with live’s **tenant_id** (or add tenant_id to templates and keep org_id if both exist).
2. Add **CRUD API for templates** (e.g. under BFF or tenants): GET/POST/PATCH/DELETE by tenant and optional type filter.
3. Use templates in flows: e.g. brainstorm “email” action uses template body; workflow or report generation uses template by key.

---

## 3. References

- **BYOM schema:** `sql-migrations/009_spine_ssot.sql` (tenant_ai_config).
- **Templates schema:** `sql-migrations/flow-a/040_create_ssot_schema.sql` (templates).
- **Audit (old repos):** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md` (§4.3), `docs/TREASURE_EXCAVATION_MICRO.md` (schema-discovery BYOT).
- **Verification (paywall, admin, tenant):** `docs/VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md`.
