# 47 — Billing and Entitlements

**Class:** Downstream implementation specification. §1–§4 restate accepted rules and the as-built
contract; §5 target metrics are subject to decision **D-07** (pricing contract).
**Date:** 2026-11-15 · **Describes commit:** `106d59ad` (`dev`)
**Governing decisions:** ADR-2026-11-04-01 (Gateway is the only coupling between tiers), `00` canon
(Entitlements plane), ADR-2026-11-13-05 rule 6 (authority decides; layers can only narrow).
**Lineage:** `docs/web-legacy/platform-specs/29-billing-platform.md` (legacy tree, not canon).

## 1. Rules

1. Billing and entitlements are a **shared Platform service**. Every client — Human Workbench, AI Workbench,
   Platform Console, API clients, MCP clients and external AI hosts — receives the same entitlement decision
   for the same tenant and principal.
2. Enforcement is **server-side at the Gateway** and in the services behind it. A frontend may render
   locked/upgrade state; it never decides.
3. **Commercial entitlements never override security authorization.** Effective access =
   authorization (One Access) ∩ entitlement. An entitlement can hide or limit; it cannot grant.
4. Entitlement changes never remove a mandatory operating view; they render it as locked
   (`44-` §A.6).
5. Provider secrets (Stripe) live only in the billing service environment.

## 2. As-built contract

| Concern                               | Implementation                                                                                                                                                                                                   | Status                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Plans and SKUs                        | `PLANS` (free, starter, …) with `PlanFeature` and `PlanLimits` (`users`, `integrations`, `apiCallsPerMonth`, `storageGb`, `aiQueriesPerMonth`, `dataRetentionDays`) in `services/billing/src/billing-service.ts` | Verified (code)                          |
| SKU tiers                             | `free`, `starter`, `professional`, `enterprise`, `addon`; one-time or recurring                                                                                                                                  | Verified (code)                          |
| Subscriptions                         | `SubscriptionStatus` incl. `trialing`, `past_due`, `paused`; `GET/POST /v1/subscriptions`                                                                                                                        | Verified (code); runtime Not Assessed    |
| Usage                                 | `POST /v1/usage`, `GET /v1/usage/:tenantId`; `UsageMetric` = `api_calls`, `ai_queries`, `storage_bytes`, `integrations`, `users`, `data_syncs`                                                                   | Verified (code)                          |
| Invoices                              | `GET /v1/invoices/:tenantId`; `InvoiceStatus` draft/open/paid/void/uncollectible                                                                                                                                 | Verified (code)                          |
| Stripe                                | `POST /webhooks/stripe`; `STRIPE_WEBHOOK_EVENTS`; `mapStripeStatus`; `calculateProration`                                                                                                                        | Verified (code)                          |
| Entitlement read                      | `GET /v1/entitlements/:tenantId` → plan, limits, 30-day usage, remaining, included feature keys; Gateway rewrites `/api/v1/billing/entitlements/*` (`services/gateway/src/index.ts`)                             | Verified (code); runtime Not Assessed    |
| Projection enforcement                | `ProjectionProfileResolver` drops views and bindings whose `requiredEntitlements` are not all held (`packages/projection-engine/src/resolvers/projection-profile-resolver.ts`)                                   | Verified (code + resolver tests present) |
| Sync paywall                          | `SyncEntitlements` (min interval, realtime webhooks, records per sync/month, history days) in `packages/types/src/sync-entitlements.ts`                                                                          | Partial (contract)                       |
| MCP / API / external-host enforcement | —                                                                                                                                                                                                                | Not Assessed (G-53)                      |

## 3. Decision path

```text
Request (any client) → Gateway: Neon Auth JWT → One Access principal + grants
  → entitlement read (billing service, cached per tenant)
  → authority ∩ entitlement → service / Projection Engine
  → response with locked-state metadata where a feature is not entitled
```

## 4. Workbench behavior

| Case                                          | Behavior                                                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| View requires an entitlement the tenant lacks | Domain view: hidden by resolver today; target: render locked state with plan reference. Mandatory view: always locked state, never removed |
| Usage limit reached                           | Read continues where policy allows; new consequential actions return a governed "limit reached" outcome; Twin reports it as an exception   |
| Trial / past due                              | Banner in shell; execution policy from plan; no data deletion                                                                              |
| Admin surfaces                                | Administration → Billing (`/admin`); Platform Console `billing`, `usage` routes                                                            |

## 5. Target commercial dimensions (D-07)

| Dimension                              | As built             | Target                                                                                 |
| -------------------------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| Plans, trials, subscriptions, invoices | Present              | Keep                                                                                   |
| Seats                                  | `users` limit        | Keep; seat assignment audited                                                          |
| Connectors                             | `integrations` limit | Count active Connection Fabric records per tenant                                      |
| Active streams                         | —                    | New metric: active sync/webhook streams (`data_syncs` is a count of runs, not streams) |
| Twin usage                             | `ai_queries`         | New metric distinguishing Twin runs, agent dispatches and model tokens                 |
| Add-ons                                | `addon` SKU tier     | Map add-ons to feature keys                                                            |
| Usage limits                           | `PlanLimits`         | Same decision across Workbench, MCP, API and AI hosts                                  |

## 6. Status

Partial overall. Gaps: Twin-usage and active-stream metrics; locked-state rendering instead of removal;
uniform enforcement across MCP/API/external hosts — **G-53**.
