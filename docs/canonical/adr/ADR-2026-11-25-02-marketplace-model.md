# ADR-2026-11-25-02: Marketplace model — one connector catalog; hosts, MCP servers and Spine services listed separately

**Status:** Accepted (founder, 2026-11-25).
**Date:** 2026-11-25
**Relates to:** ADR-2026-11-23-01 (Composio is the default connection broker), ADR-2026-11-25-01 (Platform screens live in `apps/platform`), `connection-state-resolver` v1.

## Context

Two prototype reports from the Lovable workspace on 25 November described the Platform marketplace differently: one as
three external catalogs (host connectors, core connectors, Composio) plus an MCP Registry, the other as External and
Internal marketplaces. Neither matched the approved model of one connector catalog with MCP servers in their own
marketplace, and both mixed four different kinds of thing on one screen: business-app connectors, the broker that
connects them, AI hosts, and Spine's own services.

## Decision

Each listing goes where its asset type says:

| Listing | Screen in `apps/platform` | Rule |
| --- | --- | --- |
| Business apps (CRM, email, files, calendars, support, finance, work management, data) | **Connector Marketplace** (`/integrate/marketplace`) | One catalog. Each entry shows its connection options: direct, Composio, or a host. |
| Composio | A connection option on catalog entries | A broker, not a catalog. Listing it as a catalog duplicates apps and puts the mechanism before the app. |
| AI hosts (ChatGPT, Claude, Gemini, Cursor, GitHub Copilot, Microsoft 365 Copilot, Windsurf, Perplexity) | **Connected AI Hosts** (`/integrate/hosts`) | Hosts connect to Spine; they are not business-app connectors. Onboarding's host step reads the same list. |
| MCP servers | **MCP Marketplace** (`/capabilities/mcp-marketplace`) | Their own asset type. A product with both (GitHub, Slack, PostgreSQL, Notion, Stripe) appears once in each, linked. |
| Spine-owned services (Spine Fabric, Memory Engine, Knowledge Index, Tenant MCP Pool, Spine Tools MCP, Continuity Bridge, Workbench Twin) | **Platform Capabilities** and the Platform overview | Parts of the platform, shown with their readiness. Not marketplace listings, not installable, not provider accounts. |

Status on every screen comes from `connection-state-resolver` v1. A listing is never a connection: without a
connection it is **Not connected**; "live read available" describes what a connector can do, not its state.
Connected needs an authorized live read or the registry owner's readback.

## Consequences

- The catalog is the existing one (Gateway `/api/v1/connectors/catalog` plus `packages/connectors`); no second catalog.
- Composio availability becomes a field on catalog entries, consistent with the connection registry's `broker`.
- The host registry (`config/hosts/host-adapters.json`) feeds Connected AI Hosts and onboarding.
- Prototype work in Lovable follows the same model before it is migrated.

## Not decided here

- Which catalog entries Composio can broker: recorded per entry from Composio's toolkit list, not assumed.
- Plugin listings: they share the Connector Marketplace when the catalog carries them.
