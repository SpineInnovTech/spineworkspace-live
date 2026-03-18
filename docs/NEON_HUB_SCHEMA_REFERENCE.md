# Neon hub schema reference (Data-Spine)

**Source:** Neon Data-Spine project `jolly-hall-21143893`, schema **hub**. Exported via Neon MCP `run_sql` (information_schema.columns) for Neon → Supabase migration hardening.

**When to use:** Diff against `sql-migrations/` when hardening Supabase tables. Re-export with:

```sql
SELECT table_schema, table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'hub'
ORDER BY table_name, ordinal_position;
```

**Tables in hub (29 runbook):** action_proposals, agent_decisions, ai_session_memories, ai_sessions, apps, audit_logs, credentials, doc_links, documents, events, evidence_refs, file_bindings, file_embeddings, file_versions, files, navigation_items, notebooks, permissions, playing_with_neon, projects, role_permissions, roles, signals, situations, tasks, tenants, ui_modals, user_roles, users.

**Key alignments:** hub.audit_logs (actor_user_id, event, resource_type, resource_id, metadata, ip, ua) vs public.audit_log (user_id, action, resource_type, resource_id, metadata, ip_address, user_agent). hub.action_proposals (tenant_id, action_type, parameters, status) maps to public.actions; ensure public.actions has tenant_id, action_type, created_by, approved_by, approved_at, approval_reason, rejected_by, rejected_at, rejection_reason for govern service.

_Last exported: March 2026 (MCP)._
