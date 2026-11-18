# Connector data flow — where data stops before Spine (2026-11-17)

Read-only trace of how a connected provider's records reach Spine Fabric, from `main` at
`2f9f1f1fd` and the production Cloudflare account (Worker bindings, secret names, queues). No secret
values were read and nothing was changed.

## The path in code

1. **Connect.** A person connects an app. Composio is the default broker (ADR-2026-11-15-01): the
   Gateway's `managed_connection_intents` row is the record, and the connection id is prefixed
   `composio:`. Nango (`nango:`) is frozen.
2. **Schedule.** `spineworkspace-connector-sync` runs a self-rescheduling Durable Object and the
   `connector-sync` queue. Each job asks `spineworkspace-connector` for one page:
   `POST /api/v1/connector/sync/{provider}/{entity}`.
3. **Fetch.** `spineworkspace-connector` forwards that path to `spineworkspace-loader`. The loader
   resolves credentials, builds the provider adapter (`createProviderConnector`) and runs
   `universalSync`.
4. **Ingest.** The loader enqueues records on `pipeline-process`. `spineworkspace-pipeline`
   consumes it and writes through Hyperdrive (Neon) and D1.

## Where it breaks

- **Credential resolution accepts only Nango.** `services/loader/src/bound-sync.ts` refuses any
  connection id that is not `nango:{provider}:{tenant}` with `sync_binding_denied`. A Composio
  connection can never sync. Without a connection id, the loader falls back to Nango or a locally
  encrypted token.
- **The loader has no credentials in production.** `spineworkspace-loader` has no secret bindings:
  no `NANGO_SECRET_KEY`, `TOKEN_ENCRYPTION_KEY` or `SERVICE_SECRET`. Every sync fails with 503
  (`sync_binding_unavailable`) or 422 (connector init failed). `spineworkspace-connector` has
  `NANGO_SECRET_KEY` and `GATEWAY_CONNECTOR_AUTH_SECRET` only, and no `COMPOSIO_API_KEY`.
- **Composio connect is not released.** The broker routes and catalog landed on 2026-11-15;
  production was deployed on 2026-11-10 (release #827 pending).
- **Adapters need raw tokens.** The 15 factory adapters build their own axios clients from an
  access token. Composio holds credentials (ADR-2026-11-15-01 decision 5), so a Composio sync
  needs either a request transport routed through the Connector service's Composio proxy, or a
  short-lived token handed to the loader at sync time.
- **Declared crons are absent.** `spineworkspace-pipeline` declares `*/5 * * * *`; production has
  no cron trigger on any of the five ingestion Workers.

Queues are wired as declared: `connector-sync` → `spineworkspace-connector-sync`,
`pipeline-process` (8 producers) → `spineworkspace-pipeline`, `knowledge-ingest` →
`spineworkspace-knowledge`.

## What a fix needs

1. A broker-neutral binding check in the loader: `nango:` keeps its current check, and
   `composio:` validates against the Gateway's connection record.
2. A Composio credential mode for sync (decision pending: proxy transport or short-lived token).
3. Production secrets: `COMPOSIO_API_KEY` on the Connector service and a service secret shared by
   `connector-sync`, `connector` and `loader`.
4. Release of `connector`, `loader`, `connector-sync`, `gateway` and `platform`, then acceptance:
   one real connected account syncs one entity and the records read back from Spine Fabric.

Cloudflare Access for SaaS (single sign-on for an organization's own staff) and Cloudflare CASB
(security posture scans of an organization's own SaaS tenants) do not fetch a customer's business
records into Spine, and would not repair step 3 above.
