---
title: "ADR-2026-09-04-16: Canonical End-to-End Specification"
description: "Architecture Decision Record formalizing the single continuous operating loop, discovery boundary, SSOT + deep retrieval pattern, 3-tier memory, and closed-loop reconciliation."
status: approved-canonical
date: 2026-09-04
author: SpineWorkspace Founder Architecture
supersedes: []
---

# ADR-2026-09-04-16: Canonical End-to-End Specification

## Status

**APPROVED / FOUNDER-CANONICAL**

## Context

SpineWorkspace previously documented capabilities across separate domain specifications (Spine schema, Projection Engine, Capability Fabric, Hermes execution, Reconciliation). While accurate, describing capabilities in isolation created the risk of fragmented understanding.

The product needed a single continuous end-to-end architectural specification expressing the entire system as one unbroken continuum:

> **Humans and AI work toward the same business objective, from their own workbenches, using the same governed business context.**

## Decision

1. **Adopt the 10-Stage Continuous Operating Continuum**:
   `Discover → Hydrate → Normalize → Classify → Relate → Project → Work → Execute → Reconcile → Grow`.
   The operating loop is explicitly:
   `Tools → Spine → Workbench → Human/AI → Tools → Reconciliation → Spine`.

2. **Ecosystem Discovery without Credential Theft**:
   Authorizing IW Spine Network MCP via an AI host (ChatGPT, Claude) discovers the user's existing tools, MCPs, skills, and context without transferring private OAuth credentials. Live capabilities route through:
   - The current host (if exposed);
   - An SpineWorkspace-authorized connection; or
   - Another explicitly authorized capability route.

3. **Prerequisite Flow D & Ingestion Separation (A, B, C)**:
   - **Flow D**: Identity, authority, permissions, and activation (prerequisite).
   - **Flow A**: Structured operational SSOT (bulk remains in source systems).
   - **Flow B**: Business context (emails, Slack, transcripts, documents explaining why).
   - **Flow C**: Conversational and AI continuity (chat sessions, agent plans, candidate memories).

4. **Account as the Universal B2B Anchor**:
   Account is the cross-system gravitational center relating CRM deals, support tickets, billing status, usage metrics, communications, and AI sessions.

5. **SSOT + Deep-Source Retrieval Pattern**:
   Spine maintains the canonical state and external entity IDs. When deep transaction details are required (e.g. specific support ticket transcripts), the Co-worker queries the source system on demand via the Capability Fabric.

6. **Three Memory Classifications**:
   - **Organizational Memory**: Shared tenant-level truth (accounts, contracts, policies, KPIs).
   - **User Memory**: Individual working context (preferences, personal drafts, focused views).
   - **Agentic Memory**: AI operational continuity (plans, working state, candidate memories).
     Agentic outputs require explicit human approval before being promoted to organizational truth.

7. **Projections as Ephemeral Contracts**:
   The Workbench never stores independent state. The Projection Engine composes authorized context contracts based on:
   `Role × Department × Industry × Permissions × Connectors × Context × Account`.

8. **Provider Outcome != Final Truth (Closed-Loop Reconciliation)**:
   A success response from an external provider (e.g. Salesforce API 200 OK) is only an outcome event. True Spine updates occur only after re-ingestion, verification, and reconciliation against expected state.

9. **The Core Flywheel**:
   `Know the user → Learn the user → Grow with the user`.

## Consequences

- Every subsystem operates as an integrated phase of the master flywheel.
- Eliminates security and compliance risks associated with cross-host credential leakage.
- Guarantees zero context drift for AI while maintaining 100% human decision authority.
