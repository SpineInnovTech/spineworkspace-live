# AWS Architecture Mapping Contract

**Status:** Downstream implementation specification  
**Authority:** Founder Canon and canonical contracts in `docs/canonical/`  
**Date:** 2026-09-18

This contract governs AWS architecture work for SpineWorkspace / SpineWorkspace.
AWS services are implementation infrastructure underneath SpineWorkspace
contracts; they are not a replacement architecture.

## Architectural center of gravity

The Business Context Spine remains the authority for:

```text
business truth · Work · relationships · KPIs · signals · events
memory · evidence · continuity · governance state · runtime context
```

AWS services may provide storage, compute, transport, model inference,
discovery, execution, and observability. They must not redefine these
semantics or become a second source of truth.

## Runtime invariants

| SpineWorkspace responsibility | AWS may provide | AWS must not replace |
| --- | --- | --- |
| Discovery | Service Catalog, configuration, registry, or runtime discovery | SpineWorkspace discovery semantics |
| Schema | Schema Registry or validation infrastructure | Business meaning assigned by SpineWorkspace schema contracts |
| Triage | Event processing and model inference | SpineWorkspace triage and promotion decisions |
| Spine | Durable database, object, cache, and search infrastructure | The canonical Business Context Spine |
| Memory and continuity | Durable storage, vector search, and retrieval infrastructure | Spine Memory Fabric and unfinished-business semantics |
| Twin | Bedrock model inference and model connectivity | Twin identity, context authority, approval, or execution authority |
| Hermes | Agent/runtime compute, queues, and workflow coordination | Hermes planning and orchestration semantics |
| Skills | Prompt/configuration storage and model invocation | Reusable skill contracts |
| Capabilities | Lambda, API, MCP, or connector implementations | Semantic capability identity and governance |
| Workflows | Durable workflow execution | SpineWorkspace workflow meaning and completion semantics |
| Governance | IAM, KMS, WAF, Guardrails, logging, and policy enforcement | SpineWorkspace authorization, approval, and governance authority |
| Co-worker execution | Compute and provider connectivity | Authorized execution decisions |
| Reconciliation | Events, logs, queries, and scheduled jobs | The determination of whether intended effects actually occurred |
| Workbench | AWS-hosted application infrastructure | The shared Human + AI Work surface |

## Non-substitution rules

1. AWS Agent Registry does not replace the SpineWorkspace Capability Registry.
2. AgentCore Memory does not replace the Spine Memory Fabric.
3. Bedrock Guardrails does not replace SpineWorkspace Governance.
4. A Bedrock agent does not replace Twin, Hermes, a workflow, or a governed
   co-worker unless the corresponding SpineWorkspace contract remains explicit
   and authoritative around it.
5. MCP and provider adapters implement eligible capability bindings. They do
   not own canonical truth or bypass governance.
6. AWS model routing must not create per-intent Twin identities. Twin keeps one
   stable primary reasoning model; specialized work is delegated to workers.
7. Fallbacks are for provider outage, model unavailability, quota exhaustion,
   or policy incompatibility—not ordinary intent-based identity switching.
8. `ON_DEMAND` and native model availability are not treated as free or
   universal. Region, quota, pricing, lifecycle, and model access must be
   verified before implementation.

## Required invocation path

```text
Twin / Hermes intent
  -> skill resolution
  -> semantic capability resolution
  -> SpineWorkspace governance and approval
  -> AWS runtime or Provider/MCP binding
  -> execution receipt
  -> verification and reconciliation
  -> governed Spine update
```

Every AWS design must identify the authority owner at each step and must
preserve tenant isolation, evidence, auditability, and fail-closed behavior.
Infrastructure telemetry should correlate back to SpineWorkspace Work and Spine
context rather than becoming the product-level activity record.

## AWS recommendation checklist

Before recommending or deploying an AWS service, record:

- selected AWS Region and service availability;
- service lifecycle and deprecation status;
- pricing mode, quotas, and non-free assumptions;
- Bedrock model availability and access requirements;
- SpineWorkspace contract being implemented;
- SpineWorkspace authority that remains outside AWS;
- tenant, identity, encryption, audit, and data-residency boundaries;
- execution receipt, verification, and reconciliation path;
- rollback and provider-fallback behavior.

Architecture decisions that change a frozen SpineWorkspace boundary require an
ADR before implementation. A service mapping that only changes infrastructure
may be recorded as an implementation decision without changing canonical
semantics.
