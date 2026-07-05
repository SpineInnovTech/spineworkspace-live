# 16: Observability

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

Observability in IntegrateWise provides complete visibility into system behavior through **structured logging**, **distributed tracing**, and **metrics**.

---

## 1. Responsibilities

The Observability subsystem owns:

- **Structured Logging**: JSON logs with consistent schema
- **Distributed Tracing**: Request flow across services
- **Metrics**: Time-series data on performance and business KPIs
- **Alerts**: Threshold-based notifications
- **Dashboards**: Real-time operational views
- **Retention**: Log archival and data lifecycle

---

## 2. Structured Logging

Every log entry follows this schema:

```json
{
  "timestamp": "2024-07-05T12:00:00.123Z",
  "level": "info|warning|error|debug",
  "service": "api-gateway|spine|twin|connector-salesforce",
  "traceId": "tr_abc123def456",
  "spanId": "sp_xyz789",
  "userId": "usr_alice@acme.com",
  "tenantId": "tnt_acme-corp",
  "workspaceId": "wsp_sales-2024",
  "action": "entity_created|signal_detected|capability_invoked",
  "entityId": "ent_deal123",
  "duration_ms": 145,
  "status": "success|error",
  "error": {
    "type": "ValidationError",
    "message": "Invalid email format",
    "stack": "..."
  },
  "metadata": {
    "custom_field": "value"
  }
}
```

---

## 3. Distributed Tracing

When a request arrives:

```
User Request
    ↓
API Gateway assigns traceId = "tr_abc123"
    ↓
Logs all spans with same traceId:
  - API receive (sp_1)
  - Auth check (sp_2)
  - Spine query (sp_3)
  - Governance check (sp_4)
  - Response send (sp_5)
    ↓
Trace shows full path, timings, errors
```

---

## 4. Inputs & Outputs

### Inputs
- **Application Events** (logs from services)
- **Metrics** (CPU, memory, requests/sec)
- **Distributed Traces** (request flows)

### Outputs
- **Log Aggregation** (searchable, indexed)
- **Metrics Dashboard** (Grafana, Datadog)
- **Trace Visualization** (Jaeger, Honeycomb)
- **Alerts** (PagerDuty, Slack)

---

## 5. Logging Strategy

### Log Levels
- **Debug**: Detailed internal state (disabled in production)
- **Info**: Significant events (entity created, sync completed)
- **Warning**: Degraded state (slow query, rate limit approaching)
- **Error**: Recoverable errors (validation failed, retry queued)
- **Critical**: System-level failures (database down, auth failure)

### Log Filtering
```
By level: ERROR, WARNING, INFO
By service: spine, twin, connector-*
By tenant: tnt_acme-corp
By date: last 24 hours
By entity: ent_deal123
```

---

## 6. APIs

```
GET /logs
  input: { filter?: {...}, limit?: 1000, offset?: 0 }
  output: { logs: [{...}...], total: N }

GET /metrics
  input: { metric: "request_latency|error_rate|...", resolution?: "1m" }
  output: { datapoints: [{timestamp, value}...] }

GET /traces/{trace_id}
  output: { trace_id, spans: [{span_id, service, duration, status}...] }

POST /alerts
  input: { name, condition: "error_rate > 1%", notification: "slack|pagerduty" }
  output: { alert_id, created: true }

GET /dashboards
  output: { dashboards: [{id, name, charts: [...]}...] }
```

---

## 7. Key Metrics

### Performance
- **Request Latency** (p50, p95, p99)
- **Error Rate** (%)
- **Throughput** (requests/sec)
- **Database Query Time** (ms)

### Business KPIs
- **Active Workspaces** (daily, monthly)
- **Entities Synced** (by connector)
- **Capabilities Invoked** (top 10)
- **Signals Detected** (by type)
- **Approvals Pending** (count)

### Infrastructure
- **Worker CPU** (%)
- **Database Connections** (count)
- **Queue Depth** (messages)
- **Cache Hit Rate** (%)
- **Storage Used** (GB)

---

## 8. Alerting Rules

```yaml
alerts:
  - name: "High Error Rate"
    condition: "error_rate > 1% for 5 minutes"
    severity: "critical"
    notify: ["pagerduty"]

  - name: "Slow API"
    condition: "p95_latency > 500ms for 10 minutes"
    severity: "warning"
    notify: ["slack"]

  - name: "Database Down"
    condition: "database_queries = 0 for 1 minute"
    severity: "critical"
    notify: ["pagerduty", "slack"]

  - name: "Queue Backlog"
    condition: "queue_depth > 10000"
    severity: "warning"
    notify: ["slack"]
```

---

## 9. Retention Policy

```
Logs:
- Hot (searchable): 7 days
- Warm (indexed): 30 days
- Cold (archived to S3): 1 year

Metrics:
- 1-minute resolution: 7 days
- 1-hour resolution: 90 days
- 1-day resolution: 1 year

Traces:
- Full trace data: 3 days
- Sampled (1%): 30 days
```

---

## 10. Dashboards

### Operations Dashboard
- Error rate (live)
- Request latency (p95)
- Active connectors (status)
- Queue depth
- Database CPU

### Product Dashboard
- DAU / MAU
- Top entities by type
- Most-used capabilities
- Signal detection rate
- Approval chain speed

### Finance Dashboard
- API calls (by tenant)
- Storage usage (by tenant)
- Connector sync count
- Revenue (for marketplace)

---

## 11. On-Call Runbook

When PagerDuty alert fires:

```
1. Check Observability Dashboard
   - What error rate / latency?
   - What service affected?
   
2. Check Distributed Trace
   - Which span failed?
   - What error message?
   
3. Check Logs for that span
   - Stack trace available?
   - What was the input?
   
4. If database issue:
   - Check D1 query performance
   - Assess connection pool
   
5. If external API issue:
   - Check API status page
   - Assess rate limiting
   
6. Mitigate:
   - Rollback recent deploy?
   - Scale up replicas?
   - Circuit break external API?
   
7. Post-incident review
   - Root cause analysis
   - Permanent fix
   - Prevent recurrence
```

---

## Cross-References

- **[Deployment](15-DEPLOYMENT.md)**: Infrastructure monitoring
- **[Security](14-SECURITY.md)**: Audit logging
