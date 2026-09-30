# Requirements: MCP Host Priority Onboarding

## Introduction

Rediscover and rank candidate agent hosts by current MCP coverage, then onboard only the 2–3 highest-coverage eligible hosts first. Selected hosts connect to OmniRoute and receive governed Spine network, platform, and communication capabilities. Healthy reachability and target-capability overlap outrank raw MCP counts. Mac-local configuration is operational; the repository is a sanitized, versioned mirror for cloud/bootstrap.

The credentials pasted during scoping are compromised and must be rotated before activation. Their values must never be reproduced, stored, logged, or committed. Only `${VAR}` references are allowed.

Candidate hosts: Kiro, Cursor, OpenCode, Devin, Codex/Claude, Zed, KiroCrew, and A2A/ACP hosts.

Spine endpoint: `https://spineworkspace-pipeline.connect-a1b.workers.dev`. Authentication references only: `${SPINE_SYNC_SECRET}`, `${CF_ACCESS_CLIENT_ID}`, `${CF_ACCESS_CLIENT_SECRET}`.

## Requirements

### 1. Rediscover host MCP census

**User story:** As a platform operator, I need a current census of candidate hosts and MCP coverage so selection reflects reality rather than stale assumptions.

**Acceptance criteria**
1. Enumerate every candidate host, recording absent configurations as zero coverage rather than omitting them.
2. Discover MCP definitions from Mac-local configuration and the sanitized repository mirror; do not use hardcoded historical counts.
3. Reconcile duplicate definitions and record the source for every counted server.
4. Record per host: configured count, reachable/healthy count, capability inventory, and discovery sources.
5. Emit no secret values; credential fields use `${VAR}` references only.

### 2. Rank hosts by weighted coverage and readiness

**Acceptance criteria**
1. Score configured count, reachable/healthy count, capability breadth, target-Spine overlap, context-envelope readiness, and operational maturity.
2. Healthy reachability and target overlap outweigh raw configured count.
3. Target-capability overlap breaks composite-score ties.
4. Expose all score components and produce deterministic ordering for identical inputs.

### 3. Select Phase-1 hosts using hard gates

**Acceptance criteria**
1. Select no more than the top 2–3 ranked hosts passing every gate.
2. Require: top-tier score, valid signed/server-resolved Spine context envelope, tenant isolation, public/admin separation, rotated credentials in Keychain/cloud secret manager, and confirmed Spine + OmniRoute reachability.
3. Exclude a host failing any gate and record each failing gate.
4. Do not relax gates if fewer than two hosts qualify.
5. Record evidence supporting each selected host.

### 4. Connect selected hosts to OmniRoute and Spine

**Acceptance criteria**
1. Use environment/Keychain references only; never inline credentials.
2. Verify OmniRoute and Spine endpoint reachability before marking a host connected.
3. Enforce connector connect-once: reject duplicate active connections and route reads through the existing Spine connection.
4. Failed verification leaves the host unconnected with an attributable error.

### 5. Attach governed capability groups

Capability taxonomy:
- **Spine network:** connection state, entity/relationship reads, cross-domain traversal.
- **Platform:** governed writes, projection/discovery reads, tenant configuration reads.
- **Communication:** context-bound A2A/ACP delegation and correlation-tagged messaging.

**Acceptance criteria**
1. Attach only capability groups authorized for the host, tenant, principal, and purpose.
2. Writes enforce `propose → policy evaluate → approve → execute → verify → reconcile`.
3. Record tenant/principal/correlation evidence for every attachment and invocation.
4. Block and audit any write that skips a lifecycle stage.

### 6. Enforce a Spine context envelope on every IW tool call

Required fields: tenant, principal, purpose, allowed operations, correlation ID, and expiry.

**Acceptance criteria**
1. Reject missing, malformed, expired, unsigned, or unresolved envelopes before capability execution.
2. Reject operations outside the envelope’s allowed operations.
3. Confirm signature or server-side resolution before invocation.
4. The runtime may consume the envelope but cannot mint authority independently.

### 7. Enforce tenant isolation

**Acceptance criteria**
1. Reject an envelope tenant that differs from the target resource tenant.
2. Bind each host connection and capability grant to a tenant scope.
3. Log cross-tenant rejections with correlation ID and without secret/request-body leakage.

### 8. Rotate credentials and enforce secret hygiene

**Acceptance criteria**
1. Treat all credential values pasted during scoping as compromised and block activation until rotated.
2. Store rotated values only in macOS Keychain or a cloud secret manager.
3. Use `${SPINE_SYNC_SECRET}`, `${CF_ACCESS_CLIENT_ID}`, and `${CF_ACCESS_CLIENT_SECRET}` references in local manifests, repository mirrors, logs, and generated artifacts.
4. Fail and flag any operation that would write a secret value to the repository, logs, artifacts, or agent context.

### 9. Separate public and administrative surfaces

**Acceptance criteria**
1. Customer/public catalogs expose only curated tenant-aware product capabilities.
2. Runtime, provider, routing, cache, diagnostics, and development-admin capabilities remain internal.
3. A host exposing admin capability publicly fails Phase-1 eligibility.

### 10. Provide durable local → repository → cloud synchronization

**Acceptance criteria**
1. Mac-local is the operational plane; the repository is a secret-free versioned mirror; cloud hydrates from the mirror plus its secret manager.
2. Synchronize local changes into sanitized manifests, then verify cloud/bootstrap projection.
3. Register authorized MCPs/connectors in the global registry and run tenant-wide projection/sync.
4. Validate that repository output contains no live secrets.
5. Detect and report local/repository/cloud drift without silently overwriting a newer authoritative record.

### 11. Provide per-host reversible rollback

**Acceptance criteria**
1. Detach capabilities, remove routing/activation, revoke envelope access, and revert registry changes for one host without affecting others.
2. Restore the host’s pre-onboarding state.
3. Demonstrate rollback for at least one Phase-1 host and retain audit evidence.

## Non-functional requirements

- **Security:** fail closed, rotate exposed credentials, no secret values outside approved stores, context envelope on every IW call.
- **Auditability:** census, ranking, gating, attachment, invocation, rejection, sync, and rollback carry correlation IDs.
- **Determinism:** identical census inputs produce identical ranking.
- **Reliability:** reachability is tested before connection state changes.
- **Minimality:** Phase 1 onboards at most three hosts.
- **Observability:** per-host score and gate pass/fail reasons are visible.

## Constraints

- Connector connect-once applies.
- All writes follow governed lifecycle.
- The Spine endpoint is fixed as specified above.
- Credentials are referenced by environment variable only.
- Rollback is independent per host.
- Current upstream OmniRoute must not be assumed to support arbitrary third-party MCP aggregation; the owned SpineWorkspace runtime/fork or an owned adapter must provide the composition contract.

## Assumptions and dependencies

- Mac-local configs and repository mirror are readable during census.
- macOS Keychain and a cloud secret manager are available.
- OmniRoute is reachable via `${OMNIROUTE_BASE_URL}`.
- A context-envelope issuer/resolver is an explicit dependency to design.
- Global MCP/agent/model registries and projection/sync machinery remain available.

## Out of scope

- Onboarding hosts below the Phase-1 cutoff.
- Implementing unrelated provider/model routing already supplied by OmniRoute.
- Moving canonical Spine data or governance authority into the runtime.
- Mirroring credential values or tenant data into Git.

## Security gates

- **G1:** Pasted credentials rotated before activation.
- **G2:** Secret-free repository/log/artifact output.
- **G3:** Valid context envelope on every IW call.
- **G4:** Cross-tenant requests rejected.
- **G5:** Public/admin separation verified.
- **G6:** Spine and OmniRoute reachable.
- **G7:** Connector connect-once enforced.
- **G8:** Governed write lifecycle enforced.

## Required acceptance evidence

- Ranked census with score components and sources.
- Phase-1 selection derived solely from ranking and gates.
- Rotated variable references, with no credential values in repository/logs.
- Valid-envelope success and missing/expired/out-of-scope rejection tests.
- Cross-tenant rejection test.
- Capability attachment evidence.
- Per-host rollback demonstration.
- Verified local → sanitized repository → cloud/bootstrap synchronization.

---

## MCP Architecture Correction

### Original assumption (revised)

Previously, MCP configuration was treated as something that could be independently created for each consuming tool.

### Corrected principle

> **Authenticate once to the connected MCP. Reuse that authorized identity across the ecosystem.**

### Architectural correction

Instead of:

```text
Claude ──────→ MCP A ─────→ Salesforce
Codex ───────→ MCP B ─────→ Salesforce
Agent ───────→ MCP C ─────→ Salesforce
```

the model is:

```text
Claude ───┐
Codex ────┤
Agent ────┤
Skills ───┤
Plugins ──┤
Tools ────┤
Connectors┤
Context ──┘
             │
             ▼
      Connected Spine MCP
             │
        One Auth Context
             │
             ▼
        External Systems
```

### Key rules

1. **Connect once, authorize once.** One Spine MCP connection per user/organization/host. No duplicate connections.
2. **Same authorization, same identity.** The authorization relationship between User + Organization + Host + Spine is canonical.
3. **Capabilities discovered, not duplicated.** Consuming surfaces discover and use capabilities through the shared authorized connection.
4. **Policy/scoped access.** Spine determines which host/agent/tool can use which capability; credentials are not blindly shared.
5. **No per-tool MCP recreation.** Tools do not independently configure or authorize MCP connections.

### MCP domain guidance for the configuration protocol

| Domain | What to do | What NOT to do |
|---|---|---|
| **MCP servers** | Register one canonical set in OmniRoute; propagate to tools as adapters. | Do not create separate MCP server definitions per tool. |
| **Authentication** | Establish Spine MCP connection once; store auth in Keychain/cloud. | Do not duplicate API keys/credentials per tool. |
| **Capabilities** | Expose through OmniRoute (owned fork); consume via capability discovery. | Do not expose admin capabilities on public paths. |
| **Tools/Agents** | Configure tool-specific adapters that reference the canonical MCP. | Do not let tools independently authenticate to Spine MCP. |
| **Connectors** | One active connector per account+connector (connect-once rule). | Do not create duplicate connector connections. |

### Updated security gates

- **G9:** One authorized Spine MCP connection per tenant/host; duplicate connections rejected.
- **G10:** No credentials duplicated across tools; `${VAR}` references to Keychain/cloud only.
- **G11:** Capability discovery through OmniRoute, not per-tool MCP configuration.

### Revised completion criteria

A configuration domain is complete only when:

1. One canonical MCP configuration exists (in OmniRoute + global registries).
2. Consuming tools receive adapters, not independent MCP definitions.
3. Authorization is established once and reused via capability discovery.
4. No secret values appear in tool configs (only `${VAR}`).
5. Connector connect-once rule enforced.

---
