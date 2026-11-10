# Pipeline Console: local implementation and release acceptance

The three Pipeline pages now use one owner-backed workflow:

- `/pipelines`: inspect the normalizer's actual eight stages and filter recorded runs.
- `/pipelines/runs`: inspect one source-record trace and its observed attempts and durations.
- `/pipelines/workflows`: review and revision-check the current workspace's intake pause/resume control, actor and time, retained record count, and unconfirmed deliveries.

The implemented stages are analyze, classify, filter, refine, extract, validate, sanity and sectorize. These are the retained normalizer stages, not the different illustrative labels in older design plans. This is the built-in normalization workflow, not a general business automation builder. Observed checkpoints do not prove provider readback or canonical acceptance, and the UI states that distinction.

## Authority and state

The browser calls the Platform BFF with its server-issued scope identity. The BFF resolves the product session; Gateway checks current membership and the expected workspace; Pipeline requires its private service secret and injected tenant, workspace and actor. Workflow mutations require owner/admin membership. Browser headers never supply authority. Query/body shape and response scope are bounded. Missing storage is unavailable, never an empty successful ledger. A denied or unavailable refresh removes old evidence and controls; a scope change uses a separate cache identity.

Workflow writes atomically compare a revision and persist the actor, time and request identity. The UI performs a separate authenticated GET before confirming a change. Repeating the same request does not increment the revision again. A stale request conflicts without replacing the current control.

Only admitted source intake with explicit workspace provenance is controlled. Pausing new analyze deliveries leaves in-flight stages running. The original private envelope is durably stored and independently read before acknowledgement. Resume and the five-minute scheduled handler claim at most 25 retained records with expiring leases. Delivery acknowledgements remove custody only after the consumer records the stable event identity. A sent envelope without a consumer receipt becomes eligible for re-delivery after a five-minute receipt lease. Lost Queue acknowledgements can replay that identity; no time-based retention expiry deletes paused input. Business payloads are never returned by Console APIs.

Every workspace-scoped analyze event receives a durable admission identity, including never-paused input. Admitted intake must cross the atomic canonical event boundary before operational cache writes. Its PostgreSQL transaction records canonical version, timeline, workspace projection and immutable receipt together. Independent readback and the deterministic promotion outbox are required. Replaying an older admitted event repairs that outbox without creating another canonical version or overwriting newer optional caches. The optional secondary caches and queue fanout are not claimed as fully repaired by this path.

The normalizer uses actual Queue delivery attempts, not unchanged envelope metadata, for its fourth-delivery cutoff. Failed application dead-letter transfer leaves the message unacknowledged. Every retained consumer configuration declares three retries and the existing environment's `ops-dlq` / `ops-dlq-test` as native fallback. This source configuration does not prove that queues exist or are deployed.

## Required release work (not performed by local verification)

1. Apply Pipeline D1 migration `0017_pipeline_console.sql` to the appropriate `CACHE_DB` only after selecting the environment.
2. Apply PostgreSQL migration `113_canonical_intake_event_receipts.sql` before enabling workspace-scoped intake. Its receipt joins and workbench projection are authoritative; absence fails closed.
3. Verify the private Pipeline service binding/secret, canonical database, admission scope, existing queue producers and native dead-letter target, and the scheduled trigger in that environment.
4. Exercise authenticated membership, pause, admitted intake, resume, independent ledger and canonical receipt reads using a test workspace. Check other workspace isolation and role revocation. Fixtures prove behavior locally, not production readiness.

No migrations, queue provisioning, provider writes, paid inference, remote CI or deployments were performed for this implementation.
