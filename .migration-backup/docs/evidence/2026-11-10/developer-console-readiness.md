# Developer Console: local source and fixture readiness

The four developer panels now read scoped durable evidence and use the current verified human administrator session. This is local source work. No production migration, private Worker, binding, destination, secret or schedule was provisioned, and no receiver was contacted outside fixtures.

## Scope and public interface

- `/developers/playground` runs one of three published GET operations: current identity/workspace, workspace discovery, or connector catalogue. It cannot proxy arbitrary URLs, methods or headers. The existing Gateway ingress re-verifies each read.
- `/developers/logs` shows the latest 50 actual Console check observations from D1. Response bodies and credentials are not journalled.
- `/developers/usage` aggregates those observations over the last 24 hours. It explicitly does not claim complete API traffic or billing usage.
- `/developers/webhooks` manages workspace-scoped event receivers and reads persisted delivery state. The only supported event is `developer.check.completed`, emitted after a real Console check finishes.

The owner routes are `GET /api/v1/developers`, `POST /api/v1/developers/checks`, `POST /api/v1/developers/webhooks`, `PATCH /api/v1/developers/webhooks/{endpointId}` and `POST /api/v1/developers/deliveries/{deliveryId}/retry`. API keys, non-admin members, unverified identities and changed workspace selectors are denied. Browser mutations also require same-origin requests and the exact current board scope. Every UI mutation is followed by a separate owner read; failed readback remains unconfirmed.

The shared DTO parsers reconstruct allowed fields, reject foreign workspace evidence, and omit signing material. Missing schema, failed D1 reads, malformed list results and missing aggregate rows are unavailable states, not empty successful dashboards. New endpoint/check request keys deduplicate repeated submissions; endpoint state changes require the current revision. Revocation is final.

## Private outbound owner

`services/gateway/src/developer-delivery-worker.ts` exports a private service-binding RPC entrypoint and a scheduled handler. Public HTTP returns 404. Its separate `wrangler.developer-delivery.toml` specifies no routes, disables workers.dev/previews, enables `global_fetch_strictly_public`, and includes a source-only one-minute schedule. The private Worker must be deployed separately in a reviewed release; the current Gateway/Console release path does not provision it.

`sql-migrations/d1/037_developer_console.sql` adds checks, encrypted receiver configuration, the durable outbox and delivery attempts. The same D1 owner must be bound to Gateway and delivery Worker. Activation additionally requires an exact operator-approved HTTPS-origin allowlist, a dedicated 32-byte encryption key, and Gateway's `DEVELOPER_DELIVERY` binding targeting `DeveloperDeliveryEntrypoint`. Without these prerequisites the UI reports delivery runtime unavailable.

Each drain claims at most 10 deliveries, with a 30-second claim lease, a five-second outbound timeout and at most three attempts. A source-only scheduled drain retries retained work without another browser action, recovers expired leases, and reconciles paused/revoked expired claims. The maintenance queries process at most 100 records each. Stable delivery/event IDs and payload bytes survive retries; a receiver must deduplicate the delivery ID. A crash after receipt but before persistence can lead to another attempt, so the transport is at-least-once.

Receiver secrets are AES-GCM encrypted at rest; public DTOs never include ciphertext or secret values. Endpoint destinations are immutable and revalidated at send time against the exact operator allowlist. Plain HTTP, IP literals, private/reserved hostnames, userinfo, nondefault ports, query strings, fragments and redirects are rejected. There are no private-network fetch bindings. The Worker uses the public Internet security path documented for Cloudflare's [`global_fetch_strictly_public` flag](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#global-fetch-strictly-public). This is an operator-approved destination policy, not a claim that arbitrary customer-entered DNS destinations are independently vetted.

Endpoint state and scope are checked at claim time and again immediately before outbound dispatch after asynchronous signing. Pausing holds pending work; revoking cancels it. A request already in flight can finish, which the UI states explicitly. If that request fails after pause/revocation, the persisted result cannot schedule another send. Receiver acknowledgement remains true if an already-started request completed and returned the exact signed receipt.

## Receiver contract

The POST body is a minimal event with `id`, `type`, `occurredAt`, `{tenantId,workspaceId}` and check metadata `{requestId,operationId,statusCode,durationMs}`. It contains no checked API response, user token or provider credential. Headers include `idempotency-key`, `x-spine-delivery-id`, `x-spine-event-id`, `x-spine-timestamp`, and `x-spine-signature: v1=<hex HMAC-SHA256>` over `${timestamp}.${deliveryId}.${rawBody}`. The receiving service should validate the HMAC, apply an appropriate timestamp/replay window, and deduplicate delivery IDs.

An HTTP 200 alone is insufficient. The receiver returns the exact semantic object `{deliveryId,eventId,payloadSha256,accepted:true}` and `x-spine-receipt-signature`, a lowercase hex HMAC-SHA256 over the canonical JSON with those fields in that order. The owner bounds the response to 2,048 bytes and verifies the expected event, delivery, digest and signature before recording `delivered`.

This is an **acknowledged delivery receipt**, not independent verification of a provider business effect. Govern's action verification remains a separate authority. No receipt mismatch, oversized body, unsigned response or failed transport is promoted to acknowledged success.

## Local proof

- Real SQLite tests execute the additive D1 schema and the actual developer/delivery modules: read authorization, exact catalogue dispatch, durable journal/aggregate readback, malformed D1 failures, encrypted registration, idempotent creation/checks, revision/scope isolation, pause/revoke races, claim competition, signature/digest acknowledgement, bounded retries, scheduled progress and expired-lease recovery.
- Console BFF and DOM tests exercise all four main panels, denied/unavailable evidence, credential stripping, current scope changes, duplicate-click suppression and separate mutation readback.
- Contract tests reject foreign scope, unknown lifecycle states, credential-bearing destinations and a queued delivery falsely marked acknowledged.
- Browser fixtures for the combined Console cohort are recorded by the parent session separately. These tests do not establish live deployment or a real external receiver's behavior.
