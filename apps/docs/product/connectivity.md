
# Connectivity & Connector Architecture

## Purpose

Connect Spine Workspace to systems where business data and actual operational state exist, feeding the Business Contextual Spine.

## The Tier-0 Principle

> **Business Context is the semantic foundation of Spine Workspace.** Connectors feed the Business Contextual Spine, which IS the organization's memory. Without Business Context, connectors have nothing to serve.

## Connector classes

```text
OAuth / Unified API
MCP
REST / GraphQL API
Webhook
Event
File / Document
Custom Provider
External Agent
```

## Architecture

```text
Source System
 ↓
Connector
 ↓
Loader / Event Handler
 ↓
Normalizer
 ↓
Business Contextual Spine
```

For writes:

```text
Spine Workspace
 ↓
Capability
 ↓
Governance
 ↓
Execution Binding
 ↓
Connector
 ↓
Source System
```

## Provider authentication vs IntegrateWise authentication

- IntegrateWise auth establishes tenant/workspace/capability/governance access.
- Provider auth establishes consent to external-system data/actions.

## Connector invariant

Frontend must not directly import provider SDKs or call provider APIs.

Frontend calls stable platform contracts.
Platform resolves connector/provider implementation.
