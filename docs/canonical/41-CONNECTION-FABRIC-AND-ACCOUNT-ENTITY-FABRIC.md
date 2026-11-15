# 41 — Connection Fabric and Account/Entity Fabric

**Class:** DOWNSTREAM IMPLEMENTATION SPECIFICATION. Subordinate to
[`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md).
**Status:** Accepted, 2026-11-13
**Adopted by:** [ADR-2026-11-13-03](adr/ADR-2026-11-13-03-connection-fabric-and-account-entity-fabric.md)
**Source:** Founder direction, 2026-11-13

---

## The rule

> **Connections unify access to tools. Account unification unifies the business
> entity those tools represent. They are two connected layers and are never
> merged into one.**

| Primitive                 | Question it answers                                       | Owns                                                                                                                       | Must not own                                      |
| ------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Connection Fabric**     | Which systems can this workspace access?                  | Authorized access to tools: connection ownership, `ConnectionBinding`, workspace connections, the capabilities they expose | Any customer identity                             |
| **Account/Entity Fabric** | Which records across those systems are the same customer? | Source records, entity resolution, the canonical account, its relationships and facts                                      | Credentials, connection state, provider transport |

```text
TOOL ACCESS LAYER                      BUSINESS IDENTITY LAYER
Connection ownership                   Source records
  (host-connected · direct-connected)        ↓
        ↓                              Entity resolution
ConnectionBinding                            ↓
        ↓                              Canonical Account
Workspace connections                        ↓
        ↓                              Account 360 · Workbench · Twin
Capabilities
```

Together: connect once, understand the customer once, and work across every
permitted tool from one business context.

## 1. Three identities

These are three different things. Treating any two as one is a defect.

| #   | Identity                                                                   | Examples                                                                   | Layer                    | In this repository                                                                          |
| --- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------- |
| 1   | **Provider account**: the account or container that belongs to the tool    | Salesforce org, HubSpot portal, Stripe account, GitHub org                 | Connection Fabric        | `ExternalAccount` in [28](28-PROVIDER-EXTERNAL-ACCOUNT-RESOLUTION.md); `ProviderAccountRef` |
| 2   | **Source business record**: one tool's record of a customer                | Salesforce Account, HubSpot Company, Stripe Customer, Zendesk Organization | Ingestion and provenance | Envelope `source_record_refs`; `AccountSourceRecord`                                        |
| 3   | **Canonical Spine account**: the organization SpineWorkspace reasons about | `acct_acme`                                                                | Account/Entity Fabric    | `BaseAccount.id`, `spine.account(account_id)`; `CanonicalAccountIdentity`                   |

```text
HubSpot portal  ≠  HubSpot company  ≠  canonical customer account
```

A source record is identified by provider, provider account, record type and
record id. It is **not** identified by the connection that reached it. Two
connections into the same Salesforce org see the same record. When the
provider account behind a connection is not yet resolved (28), the connection
is the only safe scope, so records seen through different connections stay
apart until it is.

The tenant's own provider account is never a customer record.

## 2. Connection Fabric

The Connection Fabric is the name for what the existing connection canon
already governs. This document adds no rule to it except the boundary above.

- Connection ownership has two modes. The founder direction calls them
  **host-connected** and **direct-connected**. They are the `host_managed` and
  `platform_managed` modes of ADR-2026-11-12-02, which is open on
  [pull request 802](https://github.com/SpineInnovTech/spineworkspace-live/pull/802)
  and not yet on `dev`. Both converge on one `ConnectionBinding`.
- A workspace sees the connections it has been given. A Sales workspace may
  hold Salesforce, HubSpot, Gmail and LinkedIn. An Account Success workspace
  may hold Salesforce, Zendesk, Slack, Gong and Jira.
- Capability routing, governance and execution stay as
  [09](09-CAPABILITY-FABRIC-AND-ADK.md), ADR-2026-09-04-09 and
  ADR-2026-10-08-02 define them.

The Connection Fabric ends at source accessibility: what this workspace may
read or change, and through which connection.

## 3. Account/Entity Fabric

### 3.1 Flow

```text
External tools
      ↓
ConnectionBindings            (Connection Fabric)
      ↓
Loader → Normalizer
      ↓
Source records                (kept, never merged away)
      ↓
Entity resolution
      ↓
Canonical Account
      ↓
Account 360 · Sales · Account Success · Twin
```

Six tools' records of Acme do not become six accounts. They resolve to one:

```text
Canonical Account  acct_acme   Acme Corp · acme.com
  source_links:
    salesforce → 001ABC
    hubspot    → 99821
    stripe     → cus_123
    zendesk    → 7712
    slack      → T8921
    github     → acme-inc
```

### 3.2 Evidence, strongest first

```text
1. explicit mapping — an administrator confirmed the link
2. verified external id — one system stores the other's id for the record
3. canonical company domain
4. legal or company registration identifier
5. billing identifier
6. known email domain
7. normalized name and address
8. relationship evidence
9. probabilistic similarity
```

### 3.3 Resolution states

| State            | Meaning                           | Supplies facts | Takes writes          | Set by                                              |
| ---------------- | --------------------------------- | -------------- | --------------------- | --------------------------------------------------- |
| `confirmed`      | The record is this account        | Yes            | Yes, under Governance | Policy or a person                                  |
| `suggested`      | A candidate waiting for a person  | No             | No                    | Matcher                                             |
| `ambiguous`      | More than one account fits        | No             | No                    | Matcher                                             |
| `rejected`       | A person said these are different | No             | No                    | A person                                            |
| `split_required` | A confirmed link is contested     | No             | No                    | Matcher, when a contrary match would itself confirm |

### 3.4 The system does not silently merge weak matches

A match is confirmed without a person only when all of these hold:

1. its confidence meets the policy threshold;
2. its strongest evidence is at or above the weakest rung the policy allows to
   confirm on its own;
3. no other account is a close rival with evidence at least as strong.

Otherwise it goes to a person as `suggested` or `ambiguous`. A match that
rests only on names or similarity is suggested at most, however confident.

Default policy: confirm at 0.95, raise for review at 0.7, weakest
self-confirming rung `billing_identifier`, rivals within 0.1 are ambiguous.
The two thresholds are the ones the pipeline already uses. A tenant policy may
replace any of them. Confidence is never authority.

### 3.5 Unification keeps provider identity

- Every source record is kept and stays linked. Unifying never deletes one or
  merges its fields into another.
- One source record is confirmed to at most one canonical account per tenant.
- A new match never moves or removes a confirmed link. A strong contrary match
  marks it `split_required` and waits for a person.
- Re-pointing a record is two recorded human decisions: reject the old link,
  confirm the new one.
- A rejection is kept, so the same pair is not proposed again.

### 3.6 The canonical account

```yaml
account:
  account_id: acct_123 # the same id as BaseAccount.id
  tenant_id: tenant_001

  identity:
    canonical_name: Acme Corporation
    legal_name: Acme Corporation Pvt Ltd
    primary_domain: acme.com

  classifications:
    lifecycle_stage: customer
    segment: enterprise
    region: APAC

  relationships:
    parent_account_id:
    subsidiary_account_ids: []
    stakeholder_ids: []

  source_links:
    - source:
        provider: salesforce
        provider_account_id: 00D000000000001
        connection_binding_id: cb_sf
        source_type: account
        source_id: "001ABC"
      state: confirmed
      resolution_method: verified_external_id
      confidence: 0.99

  provenance:
    created_from:
    last_resolved_at:
    resolution_method:
    confidence:

  status:
    active: true
```

This is the identity part of the existing account. It is not a second account
model.

### 3.7 Facts keep their source

Source-specific values are stored beside the account, not merged into one row:

```yaml
facts:
  - field: annual_recurring_revenue
    value: 250000
    currency: USD
    source: { provider: salesforce, source_type: account, source_id: "001ABC" }
    observed_at: ...

  - field: outstanding_balance
    value: 18000
    currency: USD
    source: { provider: stripe, source_type: customer, source_id: cus_123 }
    observed_at: ...
```

- Only a fact from a confirmed source record counts.
- A tenant may name the authoritative provider for a field. Then only that
  provider's value is shown as current. Another source's value is never
  substituted for it.
- When confirmed sources disagree, both values are kept and the conflict is
  marked.
- Every value shown in Account 360 can expose its value, source, timestamp,
  confidence, evidence and relationship.

### 3.8 The account is a graph hub

Contacts, stakeholders, opportunities, contracts, subscriptions, products,
tickets, meetings, emails, documents, projects, tasks, risks, goals, success
plans, deployments, usage, payments and decisions all attach to the canonical
account. This is the existing account anchor and bridge-key model
(`packages/spine-schema/src/account-anchor.ts`). It is what gives continuity
across tools.

## 4. Laws

1. **Two fabrics.** A connection never carries a customer identity. An account
   never carries a credential or connection state.
2. **Three identities.** Provider account, source record and canonical account
   are never used in place of one another.
3. **Workspace permissions differ. Account identity does not.** Two workspaces
   with different connections resolve the same record to the same account. A
   workspace's connections narrow which sources and facts it sees. They never
   change which account it is.
4. **No silent weak merge.**
5. **Unification never destroys provider identity.**
6. **One id for reasoning.** Projections, Workbench and Twin address the
   canonical `account_id`. They never address a Salesforce, HubSpot or Stripe
   id.
7. **Only a confirmed link supplies facts or takes a write.**
8. **Writes start from the canonical account** (section 5).

## 5. Writes

"Update Acme's renewal date" resolves `acct_acme` first. Then:

```text
Canonical Account
→ capability            crm.account.update
→ source record         Salesforce Account 001ABC
→ connection            cb_sf, usable in this workspace
→ Governance            approval required
→ Hermes
→ Salesforce
→ readback
→ reconciliation
→ Spine refresh
```

The Workbench never edits a Salesforce row directly.

Choosing the source record and connection fails closed:

| Reason                              | When                                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| `account_has_no_confirmed_source`   | The account has no confirmed link. An unconfirmed link is never a write target.                   |
| `no_eligible_source_for_capability` | No confirmed source can perform the capability.                                                   |
| `ambiguous_source_target`           | Two sources could take the write and none is declared authoritative.                              |
| `no_connection_in_workspace`        | This workspace holds no connection that reaches the record.                                       |
| `connection_unusable`               | The connection is revoked, expired or unhealthy. Another provider's record is never used instead. |

When two connections reach the same record, either may carry the write. The
Capability Resolver keeps its own precedence between them.

## 6. Contracts

| Piece                                                                             | Path                                                           |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Three identities, evidence ladder, states, decision, links, facts, workspace view | `packages/spine-schema/src/account-entity-fabric.ts`           |
| Canonical account to source record to connection                                  | `packages/capability/src/account-source-target.ts`             |
| Connection contracts (existing)                                                   | `packages/capability/src/contracts.ts`, `binding-authority.ts` |
| Provider account resolution (existing)                                            | [28](28-PROVIDER-EXTERNAL-ACCOUNT-RESOLUTION.md)               |

These are contracts and pure functions with tests. No service calls them yet.
The measured distance between this document and the running pipeline is
gap `G-44` in
[`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md).
