# MCP Universal Routing
## Requirements

## Introduction

IntegrateWise is the continuity substrate. The Spine stores canonical truth. MCP exposes it to any AI. ADK agents reason over it. Connectors (Nango) bridge to external tools.

Currently, if Notion wants to read a Coda page or write to Mintlify, it would need its own direct integration. This violates the doctrine: all tool communication must flow through the governed substrate.

This spec makes the IntegrateWise MCP server the **universal routing layer** for all AI-to-tool communication:

```
Any AI Client → IntegrateWise MCP → Spine + Governance → Connector → Any Tool
```

Instead of:
```
Notion → Coda (direct, ungoverned, no memory)
Coda → Mintlify (direct, no lineage)
```

It becomes:
```
Notion → MCP (connector.read) → Connector → Coda → Normalizer → Spine
Notion → MCP (connector.write) → Governance → Handoff → Connector → Mintlify
```

This ensures:
- Every cross-tool interaction is **governed** (writes need approval)
- Every data read is **normalized** (AI sees canonical entities, not vendor schemas)
- Every action has **lineage** (who requested what, from where, when)
- Every outcome **updates memory** (the system learns)

**Scope:**
- MCP tools for connector discovery + read + write
- Connector routing through Spine (reads) and Governance (writes)
- Coda + Mintlify as new connector providers via Nango
- Works with ALL existing Nango-connected tools (26 providers)

---

## Requirements

### Requirement 1 — MCP Connector Discovery Tool

**User Story:** As an AI client connected via MCP, I want to discover which tools/connectors are available for the tenant, so that I know what I can read from and write to.

#### Acceptance Criteria
1. THE SYSTEM SHALL expose `connector.list` as an MCP tool returning all active connectors for the authenticated tenant.
2. THE SYSTEM SHALL include for each connector: provider name, connection status, available entity types, and supported operations (read/write/sync).
3. THE SYSTEM SHALL scope connector visibility to the authenticated tenant only.
4. THE SYSTEM SHALL NOT require governance approval for discovery (read-only operation).

### Requirement 2 — MCP Connector Read Tool (Governed Context)

**User Story:** As an AI client, I want to read data from any connected tool through MCP, receiving canonical entities rather than vendor-specific payloads, so that I can reason over business context without knowing the source system.

#### Acceptance Criteria
1. THE SYSTEM SHALL expose `connector.read` as an MCP tool accepting: provider, entity_type, filters, and limit.
2. WHEN a read request arrives, THE SYSTEM SHALL first check the Spine (D1) for cached canonical entities matching the query.
3. IF Spine has fresh data (within TTL), THE SYSTEM SHALL return it without calling the external tool.
4. IF Spine data is stale or missing, THE SYSTEM SHALL route through the Connector (Nango) to fetch fresh data, normalize it, and promote to Spine before returning.
5. THE SYSTEM SHALL return canonical entities (not raw vendor payloads) per Thesis 2 (Normalization Independence).
6. THE SYSTEM SHALL NOT require governance approval for reads (read-through is ungoverned).
7. THE SYSTEM SHALL log every read with: tenant_id, provider, entity_type, source (spine_cache | connector_fetch), timestamp.

### Requirement 3 — MCP Connector Write Tool (Governed Action)

**User Story:** As an AI client, I want to propose writes to any connected tool through MCP, with governance approval before execution, so that no tool mutation happens without oversight.

#### Acceptance Criteria
1. THE SYSTEM SHALL expose `connector.write` as an MCP tool accepting: provider, entity_type, action (create/update/delete), params.
2. WHEN a write request arrives, THE SYSTEM SHALL create a Handoff Package proposal (state = PROPOSED) rather than executing immediately.
3. THE SYSTEM SHALL route the proposal through the standard governance gate (L7 Approval Center).
4. THE SYSTEM SHALL NOT execute the write until governance approves.
5. WHEN approved, THE SYSTEM SHALL dispatch via the Connector layer (Nango) to the target tool.
6. WHEN the write completes, THE SYSTEM SHALL capture the outcome and promote execution_memory.
7. THE SYSTEM SHALL support the same adapter framework as the Handoff Package (JSON, MCP, n8n, Zapier).

### Requirement 4 — Coda Connector Provider

**User Story:** As a user, I want Coda connected as a provider so that AI clients can read Coda pages/tables and propose writes to Coda through the governed MCP layer.

#### Acceptance Criteria
1. THE SYSTEM SHALL support Coda as a Nango connector provider with OAuth 2.0 authentication.
2. THE SYSTEM SHALL normalize Coda entities to canonical types: page → document, table → dataset, row → record.
3. THE SYSTEM SHALL support read operations: list pages, get page content, list tables, query rows.
4. THE SYSTEM SHALL support write operations (governed): create page, update page, insert row, update row.

### Requirement 5 — Mintlify Connector Provider

**User Story:** As a user, I want Mintlify connected as a provider so that documentation can be read from and written to through the governed MCP layer.

#### Acceptance Criteria
1. THE SYSTEM SHALL support Mintlify as a connector provider (API key or OAuth as supported by Mintlify).
2. THE SYSTEM SHALL normalize Mintlify entities to canonical types: page → document, section → document_section.
3. THE SYSTEM SHALL support read operations: list pages, get page content, search documentation.
4. THE SYSTEM SHALL support write operations (governed): create page, update page, publish draft.

### Requirement 6 — Universal Routing Enforcement

**User Story:** As the substrate, I want to ensure no AI client can bypass MCP to reach a tool directly, so that all communication is governed, normalized, and memorialized.

#### Acceptance Criteria
1. THE SYSTEM SHALL NOT expose raw connector credentials or API endpoints to any AI client through MCP.
2. THE SYSTEM SHALL route ALL tool reads through Spine-first (cache) then Connector (on miss).
3. THE SYSTEM SHALL route ALL tool writes through Governance then Connector (never direct).
4. THE SYSTEM SHALL emit signals for every cross-tool interaction (for the Twin to reason over).
5. THE SYSTEM SHALL guarantee that every tool interaction produces either a memory update or a logged failure.

---

## References

- continuity-bridge-foundation spec — Spine + MCP + ADK architecture
- external-customer-surface-completion spec — Handoff Package + Governance gate
- AGENTS.md DECISION 22-24 — Cloudflare-only, MCP as governed tool layer
- Thesis 2 (Normalization Independence) — LLM reasons over entities, not schemas
- Thesis 3 (Execution Portability) — any AI proposes, any runtime executes
