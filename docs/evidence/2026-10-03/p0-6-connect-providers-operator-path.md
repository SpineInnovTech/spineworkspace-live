# P0.6 — Authorized multi-source plane (Capability-First)

**Date:** 2026-10-03  
**Tenant:** `iw-customer-zero`  
**Status:** Cap-First plane ready (host comm + managed Linear + managed Pipedrive ACTIVE); blocked on One Access confirm only

## Product law (locked — founder 2026-10-03)

SpineWorkspace **does not own connectors**.

Either:

1. **Discover** already-connected host connectors, tools, plugins, and MCP attachments (connect with the *owner* of the ecosystem), **or**
2. Use **managed** connectors only (Composio / Pipedream / equivalent).

IW-native Nango → D1 is exceptional compatibility only. Creating independent siloed IW OAuth connections recreates commodity market integrations and is of no strategic use.

Precedence: **host discovery → managed → IW-native (exceptional)**.

Attached-but-unauthorized host connectors are evidence for **host re-auth**, not a reason to open parallel IW Nango OAuth.

Evaluate / refresh the plane (one-shot):

```bash
node scripts/p0-6-refresh-capability-plane.mjs
# or stepwise:
node scripts/p0-6-capture-host-estate.mjs
node scripts/p0-6-authorized-source-plane.mjs
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
```

## Path B — Host discovery (preferred)

1. Capture observational estate: `node scripts/p0-6-capture-host-estate.mjs`
   (merges `discover-host-estate --reports` + Devin inventory CRM/comm probes).
2. Host publishes a signed `host-estate-report/1` envelope
   (`POST /api/v1/integrations/host-report`) — see `scripts/discover-host-estate.mjs --reports` / `--submit`.
3. Gateway persists estate; `GET /api/v1/integrations/host-estate` returns reported connectors.
4. Onboarding UI consumes `/api/onboarding/host-discovery` (never synthesizes estate from absence).
5. Capability Resolver prefers `host` source (`packages/capability` SOURCE_PRECEDENCE).
6. Freeze `crm.*` / `support.*` / `communication.*` with One Access–confirmed **host binding ids** (not Nango connection ids).
7. G42 / C10: record `host.type` + `host.installation_id` from authorized host install + consent.

Host capabilities execute **without** IW-owned `tenant_connections` when ownership stays with the host.

**Customer Zero (Devin inventory epoch):** Pipedrive attached but 401; Gmail/Calendar attached but connect_failed; customer-io + mailerlite authenticated. Operator re-auths Pipedrive/Gmail **on Devin** — do not create siloed IW Nango for those providers.

## Path M — Managed provider (fallback)

Use when host cannot supply (e.g. support: Linear/Jira notInstalled on Devin; CRM while Pipedrive host 401).

1. Complete Composio OAuth for required toolkits (credentials stay with managed plane).
   - CRM: **Pipedrive ACTIVE** (`pipedrive_faint-ninja` / alias `cz-crm`) — HubSpot unused
   - Support: **Linear ACTIVE** (`linear_shawn-avowed` / alias `cz-support`)
2. Confirm `status=active` via Composio list; refresh `p0-6-composio-connection-status.json`.
3. `node scripts/p0-6-poll-managed-crm.mjs` — refresh + promote + stage drafts when CRM ACTIVE.
4. Persist a non-secret **ConnectionBinding** — do **not** force parallel IW Nango/D1.
5. Managed is the only non-host path we will operate at scale — not IW-owned connector silos.
6. **Next:** One Access via Descope (`p0-6-one-access-descope-confirm.mjs`) → apply `--via-descope` → C01/C10/C14 (blocker closed — see `p0-6-one-access-blocker.md`).

## Path A — IW-native Nango/D1 (exceptional)

Use only when host + managed cannot supply a required Customer Zero capability.

1. `node scripts/p0-6-nango-connect-guide.mjs` — onboarding Connect or curl nango-session.
2. Loader webhook → `tenant_connections` INSERT.
3. Refresh: `cat mcp-output.json | node scripts/p0-6-refresh-d1-evidence.mjs --stdin-json`

D1 audit is **IW-native custody evidence**, not the universal C01 gate.

## Support provider

Support was missing on Devin host (`notInstalled`). Path M resolved Linear via
Composio — freeze candidates propose `support.provider=linear` +
`support.connection_id=linear_shawn-avowed` after One Access confirm.
Do not invent IW-owned support OAuth.

## Operator sequence

```bash
# 1) One-shot refresh (host capture → plane → freeze template → C01 summary)
node scripts/p0-6-refresh-capability-plane.mjs
# Current: support=managed (Linear), communication=host; CRM blocked until Pipedrive auth

# 2) CRM unblock (pick one — never both / never IW Nango silo)
#    A) On Devin: re-auth Pipedrive (clear 401) → host:devin:pipedrive-openapi
#    B) Complete Composio Pipedrive OAuth → managed connection id

# 3) One Access confirm freeze values (host + managed candidates already proposed)
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access
node scripts/p0-6-preflight-validate.mjs

# 4) Live harnesses
node scripts/p0-6-c01-multi-source-harness.mjs
node scripts/p0-6-g42-host-install-harness.mjs
node scripts/p0-6-c14-harness.mjs
```

## Cloud agent limitation

This session confirms One Access via Descope (not WorkOS). Host OAuth consent remains host-owned; Cap-First live ingest uses managed/host plane. It can evaluate observational planes and keep tooling aligned with Capability-First.
