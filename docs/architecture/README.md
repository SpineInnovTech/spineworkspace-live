# IntegrateWise Architecture and Product Documentation

**Status:** Active derived documentation index
**Updated:** 2026-07-29

## Authority

Read these before any other file in this directory:

1. [Architecture Lock](ARCHITECTURE_LOCK.md)
2. [Implementation Contract v1.1](IMPLEMENTATION_CONTRACT_v1.1.md)
3. [Consolidated Product–Platform Contract v1.2](CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md)
4. [Source-Pack Reconciliation](SOURCE_PACK_RECONCILIATION_2026-07-28.md)
5. [Four Buttons](FOUR_BUTTONS.md) and [Twin Behavior](TWIN_BEHAVIOR.md)
6. [Tenant Spine: Fortress, Operational Cache and Flow Model](TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md)
7. [IW-Spine-Network Plugin and MCP Marketplace Contract](IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
8. [Customer Zero to External Product and Marketplace Specification](CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md)
9. [Customer Zero Hosted Plugin Code Brief](CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md)
10. [Browser Frontend and MCP Product Code Brief](BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md)

Files in `source/`, files explicitly marked Historical/Superseded and older
versioned architecture documents are lineage, not current authority.

## Current platform statement

```text
Flow D tenant/authority binding
→ Flow A structured data / Flow B evidence / Flow C cognitive candidates
→ Operational Spine
→ promotion record + required authority
→ Governed Spine Writer
→ Neon Fortress
→ search/projection rehydration
→ one RBAC Workbench + contextual Silent Twin
→ Governance → Hermes → provider → reconciled outcome
```

Neon is canonical truth. D1/KV are bounded operational state. Aging never
creates promotion authority. Department, role and industry are projection
dimensions, not database partitions.

## Messaging kit

**Your work, ready for you. The hard lifting, handled. You stay in control.**

IntegrateWise helps people stop spending their day hunting for information, reconstructing context, checking every tool, and starting routine work from zero. It connects the tools they already use and prepares the work before they arrive.

### Start here

- [Daily-Work Product Narrative](PRODUCT_NARRATIVE.md) — the customer-facing story, daily job cycle, and product behavior.
- [Stakeholder Pitch](STAKEHOLDER_PITCH.md) — a concise product and sales narrative.
- [Messaging Guide](../marketing/MESSAGING_GUIDE.md) — website, sales, and demo language that stays grounded in buyer pain.
- [Platform Architecture](PLATFORM_ARCHITECTURE.md) — internal implementation reference; not customer-facing messaging.

### The customer promise

The product should feel like this: the user opens IntegrateWise, sees what changed, understands what needs attention, picks up where they left off, and starts with the information and draft work already assembled.

AI reads, connects, remembers, notices, organizes, drafts, and tracks. It does not send, change, decide, or run work on its own. The user remains in control.

### Audience guide

| Audience             | Lead with                                                          | Avoid leading with                                  |
| -------------------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| Daily users          | Less hunting, less context rebuilding, better preparation          | Architecture, memory systems, governance, AI models |
| Buyers               | Reclaim productive time and reduce follow-up risk                  | Platform domains and provider choices               |
| Technical evaluators | Connected sources, grounded context, user approval, safe execution | Marketing claims without product proof              |
| Engineering          | Platform contracts and architecture laws                           | Buyer-facing positioning                            |

### Source basis

The buyer-facing documents are grounded in the supplied user, sales, and lifecycle writeups. They intentionally avoid unverified market sizing, revenue, traction, security certification, or customer-outcome claims.
