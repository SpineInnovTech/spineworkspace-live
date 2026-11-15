# ADR-2026-11-13-03 — Connection Fabric and Account/Entity Fabric

**Status:** ACCEPTED — 2026-11-13
**Decider:** Founder (direction of 2026-11-13)
**Relates to:** ADR-2026-09-04-06 (external systems remain authoritative),
ADR-2026-09-04-09 (host-first capability routing, `ConnectionBinding`),
ADR-2026-10-08-02 (dynamic tenant binding fabric),
[28](../28-PROVIDER-EXTERNAL-ACCOUNT-RESOLUTION.md) (provider and external-account resolution).
ADR-2026-11-12-02 (connection ownership modes) is the connection-side
counterpart; it is open on
[pull request 802](https://github.com/SpineInnovTech/spineworkspace-live/pull/802)
and not yet on `dev`.

## Context

Recent work unified how a workspace reaches its tools. That raised a second
question the connection work does not answer: when Salesforce, HubSpot, Stripe
and Zendesk each hold a record for the same customer, which account is it?

The repository had the parts but not the boundary. `spine_entity_resolution`
maps a provider id to a canonical id. The pipeline queues merge candidates for
review. `BaseAccount.external_ids` holds one id per connector. Document 28
resolves the provider account behind a connection. Nothing stated that tool
access and customer identity are separate layers, and one schema type
(`ConnectorConnection.account_id`) ties a connection to an account.

## Decision

1. Two named platform primitives are frozen.
   - **Connection Fabric** unifies authorized access across tools.
   - **Account/Entity Fabric** unifies business identity across those tools.

   They are connected and never merged. A connection never carries a customer
   identity. An account never carries a credential or connection state.

2. Three identities are kept apart: the **provider account** (connectivity),
   the **source business record** (ingestion and provenance), and the
   **canonical Spine account** (what Workbench and Twin operate on).
3. Entity resolution uses a nine-rung evidence ladder and five link states:
   `confirmed`, `suggested`, `ambiguous`, `rejected`, `split_required`. A weak
   match is never confirmed silently. Confidence never grants authority.
4. Unification preserves every source record. One source record is confirmed
   to at most one canonical account per tenant.
5. Facts are stored with their source and are not merged into one account row.
6. Workspace permissions differ. Account identity does not.
7. Projections, Workbench and Twin address the canonical `account_id`, never a
   provider's id.
8. A write starts from the canonical account and resolves to a source record
   and a connection before Governance. That resolution fails closed.

The full specification is
[`41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md`](../41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md).

## Consequences

- The contracts are `packages/spine-schema/src/account-entity-fabric.ts` and
  `packages/capability/src/account-source-target.ts`. They are pure and tested.
  No service calls them yet.
- The pipeline's identity resolution, the resolution table and the account
  schema do not yet meet this decision. The differences are recorded as gap
  `G-44`. No table was migrated and no stored link was changed.
- `ConnectorConnection.account_id` in `packages/spine-schema/src/account-anchor.ts`
  contradicts decision 1. It is marked deprecated and left in place; removing a
  published field is a separate change.
- Document 28's `ExternalAccount` is the provider account of decision 2. It is
  connectivity state and is never a customer record.
- This decision does not change connection ownership, capability routing or
  governance.
