# Folder Watcher — deployment identity resolved, 2026-12-02

Read back from the Cloudflare API and from `services/folder-watcher/wrangler.toml`. Nothing was deleted,
disabled or redeployed.

## Finding: two environment deployments, not two services

`services/folder-watcher/wrangler.toml` declares the same source three times:

| Target | Worker name |
| --- | --- |
| default | `spineworkspace-folder-watcher` |
| `[env.test]` | `folder-watcher-test` |
| `[env.prod]` | `folder-watcher-prod` |

Both deployed Workers come from that one file, five minutes apart on 2026-10-23:

| Worker | Deployed | Version | Routes | Bindings |
| --- | --- | --- | --- | --- |
| `folder-watcher-prod` | 2026-10-23T02:49:30 | `e5f0781c` | none | `AI_SEARCH:vectorize`, `FOLDER_WATCHER_DO:durable_object_namespace`, `PIPELINE_QUEUE:queue`, `SPINE_CACHE_DB:d1` |
| `spineworkspace-folder-watcher` | 2026-10-23T02:54:57 | `8c20b869` | none | identical |

So the earlier reading — "two deployed scripts, duplicate to resolve" — was wrong. It is one logical service with
an environment split, and `services/folder-watcher` is the canonical owner.

## The real risk this exposes

Both Workers are **producers on the production `pipeline-process` queue**:

```
pipeline-process producers: folder-watcher-prod, spineworkspace-folder-watcher,
  spineworkspace-connector, spineworkspace-gateway, spineworkspace-intelligence,
  spineworkspace-loader, spineworkspace-mcp-connector, spineworkspace-pipeline,
  spineworkspace-webhook-ingress
pipeline-process consumers: spineworkspace-pipeline
```

The unqualified `spineworkspace-folder-watcher` therefore writes into the same production queue with the same
Durable Object binding as the prod-labelled Worker. If both are scheduled or triggered on the same source, the
pipeline receives duplicate ingestion events. That is an isolation defect, not a naming one.

## Recommendation (needs approval before any change)

1. Confirm whether the default Worker is triggered at all — cron triggers are not exposed by the endpoints used
   here; check the dashboard's Triggers tab for both Workers.
2. If it is triggered, retire `spineworkspace-folder-watcher` (the unqualified target) so only
   `folder-watcher-prod` and `folder-watcher-test` exist, matching the test/prod split every other service uses.
3. If it is not triggered, delete it as an unused deployment — after confirming no queue consumer or service
   binding references it.
4. Do not touch `folder-watcher-prod` until the above is answered; it is the live ingestion path.

Not established here: cron schedules, actual message volume per producer, Durable Object class identity behind
`FOLDER_WATCHER_DO`, and whether duplicate events are already arriving at `spineworkspace-pipeline`.
