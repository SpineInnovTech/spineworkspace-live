# SpineWorkspace — Technical Summary (one page)

**What it is.** A shared workbench where a person and their AI twin work from one governed record of the business, across the tools the team already uses. The AI drafts, a person approves, and the source system confirms the result.

**First users.** Customer success managers (CSMs) and technical account managers (TAMs). They share accounts but work in different tools. On each account job — an onboarding plan, QBR prep, an escalation, a renewal — the twin drafts the customer follow-up and the engineering work from the same record. A person approves both, and the account is updated from the verified result.

## How it works

```
AI hosts (ChatGPT, Claude, Cursor…) ──MCP + OAuth──▶ Spine Network MCP (29 tools) ──┐
Person ─────────────────────────────────────────────▶ Workbench ─────────────────────┼─▶ Spine: business context,
Systems of record (GitHub, CRM, Slack…) ──webhooks / APIs──▶ ingestion pipeline ─────┘   work, decisions, memory
                                                                                           │
   Twin proposes ─▶ Govern: versioned plan ─▶ human approval ─▶ Hermes executes ───────────┘
   ─▶ result read back from the source ─▶ verified ─▶ KPI and work item updated
```

## What's technically distinctive

1. **One context for people and AI.** The Workbench and every MCP host read the same governed context bundle. Work moves between hosts by reference (`work_id`), never by copying credentials or raw history.
2. **Approval is bound to an exact plan.** Plans are immutable and hashed, and an approval is a single-use token for that hash. Any change to the plan invalidates the approval. Execution reports "submitted" until the source system confirms.
3. **Memory has a lifecycle.** Personal, session, agent and organizational memory are kept separate. AI-generated items are quarantined (`isAiOrigin`) until a human approves them.

## Built

- **Stack:** a TypeScript monorepo.
  - Next.js 16 workbench.
  - 44 Cloudflare Workers services.
  - Neon Postgres and Cloudflare D1, with Cloudflare Queues for async work.
  - Descope identity, plus OAuth with dynamic client registration for MCP hosts.
- **Engineering record:**
  - 3,639 commits since February 2026 and 622 test files.
  - Conformance gates for ownership and tenancy.
  - A certification run in September 2026, in a local environment: 15 of 16 phases passed.

## Status

**Live today** `[VERIFY on submission day]`:
- The MCP server runs on the dev and test environments with OAuth.
- Tenant isolation is certified.
- One account job (the renewal-risk example) runs end to end in test harnesses.

**Not yet:**
- Production hostnames.
- Real-provider execution through the production execution service.
- Paying customers.

## Next 90 days

- Production certification of the account-team jobs, starting with the verified example.
- Three to five design partners.
- A single owner for execution and for memory writes.
