# 10 — Capability Fabric

**Status:** Canonical; registries and services are implemented in part

## Definition

A capability is a registered operation that may read, derive, or change work
state. The Capability Fabric provides registration, discovery, versioning,
health, resolution, preparation, invocation, and outcome evidence.

## Internal fabric

The frozen registry includes:

| MCP                    | Capability count | Domain                                              |
| ---------------------- | ---------------: | --------------------------------------------------- |
| Provider Management    |               15 | `provider.*`, `apps.*`, `connections.*`, `oauth.*`  |
| Integration Management |               28 | `connectors.*`, `sync.*`, `webhooks.*`, `schemas.*` |
| Task Management        |               12 | `tasks.*`                                           |

The MCP Pool pattern is:

```text
Registry → Resolver → Health → Routing → Versioning
```

## Capability contract

Each capability declares:

- stable ID, version, and purpose;
- input and output schemas;
- provider or implementation;
- required identity, tenant, and connection evidence;
- data access and side effects;
- risk and approval policy;
- preparation and invocation rules;
- idempotency and timeout;
- status events and evidence;
- verification and reconciliation;
- owner, lifecycle, and deprecation.

## Execution modes

A capability may use a local runtime, provider API, MCP tool, agent delegation,
workflow, browser agent, human task, or deferred synchronisation. The mode does
not change the governed outcome path:

```text
Intent → resolution → immutable plan → policy → approval
→ Hermes → provider → outcome → Pipeline → reconciliation
```

## Resolution

The Resolver may choose among multiple implementations only when all mandatory
identity, tenant, connector, schema, health, scope, policy, and version checks
pass. An operational provider name alone is insufficient.

## Public/private boundary

The internal Fabric may contain many low-level tools. The public MCP remains the
exact nineteen semantic Spine tools. Provider adapters, raw registry operations,
transport details, and internal handoffs are not exposed publicly.

## Acceptance

A catalog entry with no consumer or runtime path is Defined, not operational. A
capability with no evidence, failure path, or reconciliation is incomplete.
