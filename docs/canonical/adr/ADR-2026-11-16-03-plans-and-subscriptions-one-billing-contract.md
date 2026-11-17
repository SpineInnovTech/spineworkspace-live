# ADR-2026-11-16-03: SpineWorkspace plans and subscriptions — Stripe and Razorpay behind one billing contract

**Status:** Proposed; decisions 2 (as amended), 4 and 5 accepted by the founder on 2026-11-16
**Date:** 2026-11-16
**Decider:** Founder (direction given 2026-11-16: integrate payment services; first slice SpineWorkspace
plans and subscriptions; Stripe and Razorpay behind one billing contract; build after the Replit
pairing proof)
**Relates to:** [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
(decision 9), [ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md),
[`services/billing/src/SPINE_FABRIC_BOUNDARY.md`](../../../services/billing/src/SPINE_FABRIC_BOUNDARY.md)

**Amended (2026-11-16) by [ADR-2026-11-16-06](ADR-2026-11-16-06-one-company-one-product-ecosystem-one-platform.md):**
Razorpay is the initial payment provider. The provider-neutral contract of decision 2 stays: Stripe
and other providers become later adapters behind it, and no caller branches on the provider.
Decision 3 starts with Razorpay Checkout. Decision 8's sequencing is replaced by ADR-2026-11-16-06
decision 8 (parallel tracks). Before real payment collection, the merchant account, legal entity,
live credentials, supported subscription features and settlement configuration are verified. The
title and text below are kept as the original record.

## Context

- `services/billing` already holds a plan catalogue in code (`PLANS`), subscription, usage, invoice,
  entitlement and checkout routes, and webhooks for both Stripe and Razorpay with signature
  verification and replay protection (KV `WEBHOOK_REPLAY`). It carries two route generations,
  `/v1/*` and `/v1/billing/*`. Checkout selects a gateway per request and creates a Stripe Checkout
  session for Stripe.
- The Gateway routes `/api/v1/billing` and `/webhooks/billing` to the `BILLING` service binding.
  `config/deployments/deployment-ownership.json` records the billing Wrangler config as bundled into
  the Gateway Worker and not deployed separately. The live runtime path is not verified.
- Billing state is written to a Supabase PostgreSQL database (`FORTRESS_DATABASE_URL`, over REST)
  that the code calls its single source of truth, with D1 as an edge cache. The boundary note
  classifies it as external source-system state that reaches Spine by re-ingestion, never by direct
  Spine writes. The repository's two-database doctrine (Neon for Business Context, D1 for edge and
  operational state) names no billing owner.
- The Platform Console has billing pages. The fixed sidebar places Plan & Usage under
  Administration, and visibility there is permission- and entitlement-aware.

## Decision (proposed)

1. **Scope: SpineWorkspace's own plans and subscriptions.** Plans, subscriptions, invoices and usage
   limits for each tenant, shown in Administration › Plan & Usage. A customer's own business
   payments are not in scope: Finance records stay Business Context reached through connectors and
   capabilities. Marketplace purchases are a later decision.
2. **One billing contract, two providers.** A provider-neutral contract covers plans, checkout,
   subscription lifecycle, invoices, usage, entitlements and webhooks. Stripe and Razorpay are
   adapters behind it, and no caller branches on the provider. The two existing route generations
   are consolidated into that contract.
3. **Hosted payment pages only.** Checkout and payment-method management use the providers' hosted
   flows (Stripe Checkout and Customer Portal, Razorpay Checkout). Card data never reaches
   SpineWorkspace.
4. **A provider event counts only after verification.** Signatures and replay protection, as today,
   then idempotent processing and reconciliation against the provider's API. A subscription is
   active only when the provider confirms it.
5. **Entitlements are derived and enforced by the Platform.** One Access resolves a tenant's
   entitlements from its verified subscription on the server, and the connection manifest carries
   the result. No frontend, Developer Studio customization (ADR-2026-11-16-01 decision 9) or hosting
   tool can grant one.
6. **Billing state is not Business Context.** It describes the tenant's relationship with
   SpineWorkspace and never enters the Spine Fabric as the customer's business truth.
7. **Authority and secrets.** Only an authorized tenant administrator starts or changes a paid
   plan. Credits, refunds and plan overrides are audited operator actions. Provider keys live in the
   vault, never in a frontend, a content record or a public environment variable.
8. **Sequencing.** Implementation follows the Discovery Agent path (ADR-2026-11-16-04) and the
   Replit pairing proof (ADR-2026-11-16-02). Validation runs through the local hard gates while
   CircleCI and GitHub Actions are waiting on credits.
9. **AI usage has two commercial modes** (ADR-2026-11-16-05). Spine-managed AI is part of a plan,
   with defined usage allowances. With BYOK the customer pays the model provider directly, and the
   subscription covers the Platform, Workbench, governance and orchestration. Models.dev pricing is
   reference metadata, never billing data.

## Not decided here

- Which provider serves which tenants, for example by billing country and currency, and whether a
  tenant can switch.
- Where billing state lives: keep the Supabase store as an external source system, or move it under
  the Platform's databases. The two-database doctrine needs an answer either way.
- The plan catalogue and prices (the public site carries no price table), trials, proration and
  dunning.
- Tax: GST invoices in India, VAT or sales tax elsewhere.
- How AI model spend (`billing-configuration.json`) is metered into Plan & Usage.
- Whether `services/billing` runs bundled into the Gateway or as its own Worker behind the
  `BILLING` binding.

Boundary: decision record only. No billing route, schema, provider account, webhook, price or
credential changed.
