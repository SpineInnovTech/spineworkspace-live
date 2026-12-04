# ADR-2026-11-27-01: Neon Auth is the canonical sign-in; `app.tenant_id` is the one tenant setting

**Status:** Accepted. **Partially superseded (2026-12-02):** decision 1 (Neon Auth is the canonical sign-in; Clerk
superseded) is reversed for customer-facing sign-in by ADR-2026-12-02-04 — Clerk is canonical behind One Auth and Neon
Auth is a transitional compatibility path until an approved migration. Decision 2 (`app.tenant_id`) stands.
**Date:** 2026-11-27
**Decider:** Founder, on 2026-11-27: "Neon Auth is canonical" and "use app.tenant_id".

## Context

- **Three sign-in providers in the code.**
  - **Neon Auth.** Production MCP consent requires a verified Neon Auth session and an active Neon membership
    (`services/mcp-connector/src/lib/oauth-auth-server.ts`).
  - **Clerk.** Added to `apps/web` on 2026-11-24 (a4e6f06b). Its three sign-in files import `@clerk/nextjs` and
    `@clerk/ui`, which `apps/web` does not depend on, so they do not compile.
  - **Descope.** Named in the journey smoke scripts and in `config/hosts/host-adapters.json`.
- **Three names for one tenant setting.** The row-security policies read `app.current_tenant`,
  `app.current_tenant_id` and `app.tenant_id`, and no service sets any of them. The Adaptive Spine Base Schema v1 reads
  `app.tenant_id`.

## Decisions

1. **Neon Auth is the canonical sign-in** for people and for AI-host consent. Clerk and Descope are superseded.
2. **`app.tenant_id` is the only tenant setting.**
   - Every row-security policy reads it through `spine.current_tenant_id()`, which returns `NULL` when it is unset.
   - Migration 115 rewrites the existing policies to call that function.
   - New schema, including the Adaptive Spine Base Schema v1, uses the same function.

## Consequences

- **Clerk and Descope code is superseded, not yet removed.** It is retired in its own reviewed change, after a
  consumer check. That covers:
  - the three `apps/web` Clerk files;
  - the `feat/clerk-mcp-resource-oauth-20261124` branch;
  - Descope host keys and journey steps.
- **The organisation scope is unchanged.** `app.current_org_id` (Clerk-era auth and billing tables in `flow-a/029`
  and `flow-a/030`) is left alone. It goes with the Clerk retirement.
- **Enforcement is a separate, approved step.** The Workers connect as the table owner, which row security does not
  apply to. Enforcing tenant isolation in the database needs all three of:
  - a non-owner runtime role;
  - `FORCE ROW LEVEL SECURITY` on tenant tables;
  - services that set `app.tenant_id` in every transaction.

  Until then, isolation rests on each query's own tenant filter, as it does today.

## Verification

`sql-migrations/tests/run-114-115.sh` runs on PostgreSQL 16 with pgvector. It checks 114 against 081's real table
and 115 against one table for each policy form the repository uses, read by a non-owner role:

- each tenant sees only its own rows;
- an unset tenant sees none, without an error;
- a legacy setting alone grants nothing;
- casts, commands and roles are unchanged;
- the organisation policy is untouched.
