# MCP registration, discovery and reviewed inventory

Source and local fixture evidence only. No external MCP endpoint, OAuth provider, database migration, service binding or scheduled Worker has been provisioned.

## Ownership and lifecycle

The existing tenant endpoint registry had no consumer for `pending_discovery`. The new `/api/v1/mcp-inventory` owner lets an active workspace administrator request discovery for an already registered tenant endpoint. The durable workspace inventory moves through queued → discovering → discovered → explicitly reviewed active inventory. Pause and permanent revocation are revision-checked. Rediscovery invalidates the prior review. A changed endpoint is stale and requires rediscovery; corrupt hashes or evidence fail closed.

Current database membership, principal identity, tenant status and exact workspace are checked at mutation, worker claim, every network request and final commit. A late worker cannot publish after pause, revocation, replacement claim or expiry. The scheduled consumer recovers expired claims, retires lost authority, and retries transient transport errors at most three times. Each drain handles at most five attempts and 100 retired claims. A missing schema or unavailable read is not an empty successful inventory.

The Console requires review of an exact snapshot hash/revision, then an independent GET confirming the revision advanced once. Credentials and protocol session identifiers are never exposed or persisted. Failed reads hide previous evidence. The old registry remains a tenant registration fact; workspace review is displayed separately.

## Protocol and outbound boundary

The source-only private Worker uses `global_fetch_strictly_public`, no public routes, no private network bindings, and exact operator-approved HTTPS origins. Literal/private hosts, credentials, queries, fragments, ports, unknown origins and redirects are denied. Discovery invokes only `initialize`, `notifications/initialized`, and `tools/list`. It never invokes a tool.

Supported subset: MCP `2025-11-25` with JSON Streamable HTTP responses. Unsupported protocol versions and SSE-only responses fail explicitly. Tool metadata is untrusted text: no schema execution or inference. Bounds are five pages, 100 unique tool names, depth eight, 1,000 schema nodes, 128KiB per response and inventory; each request times out after five seconds and an attempt lease lasts one minute. Command input is bounded before parsing by 1KiB and two seconds.

Specification: [MCP version negotiation](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/2025-11-25/docs/specification/versioning.mdx), [MCP architecture and tool listing](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/2025-11-25/docs/docs/learn/architecture.mdx).

## Three distinct readiness facts

- **Inventory activation:** durable review of the exact endpoint/protocol/tool snapshot, implemented here.
- **Runtime invocation:** existing prewired service bindings retain their existing MCP Pool runtime. Dynamic HTTPS endpoints have no authorized invocation adapter. The Console explicitly reports this limit; metadata discovery does not create a capability execution grant. Production/test Pool `/register` remains disabled.
- **Governed business readback:** Hermes’ existing MCP adapter treats the invocation response as an executor acknowledgement and returns no independent provider observations. This work does not claim independent business-effect verification for arbitrary MCP tools.

## Release prerequisites and local proof

Future reviewed release must apply `sql-migrations/d1/039_mcp_discovery.sql`, provision the private Worker described by `services/gateway/wrangler.mcp-discovery.toml`, its shared D1 binding and approved origin list, and Gateway’s `MCP_DISCOVERY` RPC binding. None is part of this local repair.

Local evidence: 43 real SQLite owner/protocol/authority tests and 20 Console BFF/DOM tests passed, including concurrency, current membership revocation at each write boundary, worker expiry, stale response fencing, origin/redirect refusal, pagination/schema bounds, corrupt/stale snapshot rejection, exact review and independent readback. Additional bounded-command contract tests are recorded in the local validation output.
