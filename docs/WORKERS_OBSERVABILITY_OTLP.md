# Cloudflare Workers — Observability & External Logging (OTLP)

Workers can export **telemetry** (traces, logs) to external tools via **OpenTelemetry (OTLP)**. Configure in wrangler.toml and/or the Cloudflare Dashboard.

---

## External destinations supported

| Tool                              | Best for                                   | OTLP / setup                                                               |
| --------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| **Honeycomb**                     | Distributed tracing, high-cardinality data | `https://api.honeycomb.io/v1/traces`; header `X-Honeycomb-Team: <api_key>` |
| **Grafana Cloud**                 | Unified monitoring, dashboards, Prometheus | OTLP endpoint in Grafana Cloud                                             |
| **Sentry**                        | Error tracking, stack traces, alerts       | OTLP or Sentry DSN                                                         |
| **Axiom**                         | Log analytics, full-text search            | OTLP endpoint                                                              |
| **Datadog / New Relic / Elastic** | Via OTLP-compliant endpoints               | Use provider’s OTLP endpoint                                               |

**Dashboard (create destinations):**  
[Observability → Destinations](https://dash.cloudflare.com/a1bbbb12a32cdbb68dd170b09fe8b5f3/workers-and-pages/observability/destinations) — add OTLP endpoint URL and auth headers, then reference the destination name in wrangler `destinations = ["..."]`.

---

## Wrangler config

Enable observability in `wrangler.toml`:

```toml
[observability]
enabled = true

[observability.logs]
enabled = true
head_sampling_rate = 1        # 1 = 100% of invocations
# destinations = ["logs-destination-name"]   # optional: name from Dashboard

[observability.traces]
enabled = true
head_sampling_rate = 0.05    # 5% of requests (manage cost)
# destinations = ["tracing-destination-name"]
```

Create **destinations** in the Dashboard (OTLP URL + auth headers), then reference them by name in `destinations = ["..."]`.

---

## Recommended sampling by environment

| Environment    | Logs sampling | Traces sampling  | Rationale                          |
| -------------- | ------------- | ---------------- | ---------------------------------- |
| **Staging**    | 0.1 (10%)     | 0.01 (1%)        | Lower cost, enough for debugging   |
| **Production** | 1 (100%)      | 0.1–0.2 (10–20%) | Full logs; sampled traces for cost |

Example for production-only in wrangler.toml:

```toml
[observability]
enabled = true

[observability.logs]
enabled = true
head_sampling_rate = 1

[observability.traces]
enabled = true
head_sampling_rate = 0.2
```

**Env-specific staging vs production (optional):** To use lower sampling in staging and higher in production, add observability under each env. Example:

```toml
[env.staging]
name = "integratewise-gateway-staging"
[env.staging.observability]
enabled = true
[env.staging.observability.logs]
enabled = true
head_sampling_rate = 0.1
[env.staging.observability.traces]
enabled = true
head_sampling_rate = 0.01

[env.production]
name = "integratewise-gateway"
[env.production.observability]
enabled = true
[env.production.observability.logs]
enabled = true
head_sampling_rate = 1
[env.production.observability.traces]
enabled = true
head_sampling_rate = 0.2
```

If you only set top-level `[observability]` (as in gateway, workflow, connector, pipeline), that applies to all envs; use the above when you want different rates per env.

---

## Telemetry types

| Type        | Description                                      | Export via OTLP |
| ----------- | ------------------------------------------------ | --------------- |
| **Traces**  | Request flow, bindings (KV, R2, services), fetch | Yes             |
| **Logs**    | `console.log`, invocation logs, errors           | Yes             |
| **Metrics** | Request count, CPU time, etc.                    | Not yet         |

---

## Honeycomb quick setup

1. Get **Honeycomb API key** and (optional) dataset.
2. In Cloudflare: **Workers & Pages** → **Observability** → **Destinations** → Add destination.
3. Provider: **Honeycomb** (or “Custom” for OTLP).
4. Endpoint: `https://api.honeycomb.io/v1/traces`.
5. Header: `X-Honeycomb-Team: <your_api_key>` (and optionally `X-Honeycomb-Dataset: workers-traces`).
6. In wrangler.toml add `destinations = ["<destination-name>"]` under `[observability.traces]` and/or `[observability.logs]`.
7. Deploy: `wrangler deploy`.

---

## Early startup (minimal cost, $0)

For an early-stage startup, use a **minimal stack** that stays free:

| Tool                         | Cost      | Purpose                                                                           |
| ---------------------------- | --------- | --------------------------------------------------------------------------------- |
| **Cloudflare Observability** | Free      | Logs, traces, metrics — already enabled on gateway, workflow, connector, pipeline |
| **Sentry**                   | Free tier | Error tracking, stack traces, email/Slack alerts                                  |

**Skip for now:** Honeycomb, Datadog, full Grafana (add when you need advanced tracing or custom dashboards).

**Sentry setup (optional):**

1. Create a free account at [sentry.io](https://sentry.io/signup/); create a project (e.g. “Workers”).
2. Add **SENTRY_DSN** to the Cloudflare Secrets Store (or Worker Dashboard) and bind it in the Worker(s) that should report errors.
3. In Worker code, use `@sentry/cloudflare` (or fetch Sentry ingest URL) to send errors; set `tracesSampleRate` (e.g. 0.1) to limit volume.

Alternatively, add Sentry as an **OTLP destination** in Cloudflare Observability (if your Sentry plan supports OTLP) and reference it in wrangler `destinations`.

---

## Recommendation for this repo

- Use **Cloudflare’s built-in** Observability (Logs + Traces) for day-to-day debugging.
- Add **Sentry** (free tier) for error alerting and stack traces.
- Add **Honeycomb** (or another OTLP destination) only when you need advanced distributed tracing.
- Keep **traces** sampling at 0.05–0.2 in production to control volume and cost.

Services in this repo can enable observability via the same `[observability]` block in their `wrangler.toml`; see `services/gateway/wrangler.toml` for the pattern.

---

## References

- [Workers Observability — Traces](https://developers.cloudflare.com/workers/observability/traces/)
- [Workers Observability — Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs)
- [Exporting OpenTelemetry Data](https://developers.cloudflare.com/workers/observability/exporting-opentelemetry-data/)
