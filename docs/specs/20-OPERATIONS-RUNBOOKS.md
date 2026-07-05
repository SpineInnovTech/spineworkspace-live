# 20: Operations Runbooks

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

This document contains **operational procedures** for common scenarios: incident response, maintenance, scaling, and troubleshooting.

---

## 1. Incident Response

### Escalation Chart

```
Level 1 (15 min SLA): Engineer on-call
  ↓ if unresolved
Level 2 (30 min SLA): Team lead
  ↓ if unresolved
Level 3 (1 hour SLA): Director + Customer Success
  ↓ if unresolved
Level 4 (2 hour SLA): VP Engineering + CEO
```

---

### High Error Rate Incident

**Symptom**: Error rate > 1% for 5 minutes

**Response**:

```
1. [Immediate] Page on-call engineer
2. Check Observability Dashboard
   - Which service is failing? (Spine, Twin, Connector, etc.)
   - What error message most common?
   - When did it start?
3. Check Logs for that service
   - Search for "ERROR" in last 10 minutes
   - Is there a pattern? (DB timeout, API rate limit, memory leak)
4. Check Recent Deployments
   - Anything deployed in last 30 minutes?
   - If yes: ROLLBACK immediately
5. Check External Dependencies
   - Salesforce API status page
   - Google status page
   - AWS status page
6. Investigate Root Cause
   - If DB: Check query performance, connection pool
   - If API: Check rate limits, IP blocks
   - If code: Check logs, check for memory leak
7. Mitigate
   - Scale up replicas (if needed)
   - Circuit break external APIs (if needed)
   - Roll out hot fix (if needed)
8. Monitor
   - Watch error rate drop below 0.5%
   - Check for cascading failures
9. Post-Incident
   - Document what happened
   - RCA meeting within 24 hours
   - Action items assigned + tracked

SLA: Resolve to < 0.5% error rate within 30 minutes
```

---

### Database Connectivity Lost

**Symptom**: Spine queries return connection timeout

**Response**:

```
1. [Immediate] Page database team + on-call
2. Check D1 Status (Cloudflare Dashboard)
   - Is database replicated? Check replication lag
   - Are there deadlocks?
3. Check Connection Pool
   - Max connections: 100
   - Current connections: ?
   - Are connections leaking? (should have ~ 5-10 idle)
4. Investigate Queries
   - Are there slow queries blocking connections?
   - Check query execution time logs
5. Mitigate
   - Kill long-running queries: SELECT pg_terminate_backend(...);
   - Reduce connection timeout
   - Circuit break reads (fall back to cache)
6. If Still Broken
   - Failover to backup database (takes ~10 min)
   - Restore from latest snapshot
7. After Recovery
   - Run consistency check (reconcile Spine vs source systems)
   - Check for data loss
   - Restore from transaction log if needed

SLA: Restore database connectivity within 15 minutes
```

---

### Connector Sync Failing

**Symptom**: Salesforce connector hasn't synced in > 4 hours

**Response**:

```
1. Check Connector Status
   GET /connectors/{connector_id}
   → Look at lastSyncAt, error status
2. Check Connector Logs
   - Search for connector errors in last 4 hours
   - Is it auth error? Rate limit? Network timeout?
3. If Auth Error
   - Check if Salesforce credential expired
   - Re-authenticate via Nango: open dashboard
   - Connector should retry sync automatically
4. If Rate Limited
   - Check Salesforce rate limit window
   - Wait 60 seconds
   - Retry sync: POST /connectors/{id}/sync
5. If Network Timeout
   - Is Salesforce API down? Check status page
   - Retry with exponential backoff
   - If > 3 retries: mark as degraded, alert customer
6. If Data Mismatch
   - Run full refresh (might take 30 min for large orgs)
   - POST /connectors/{id}/sync?mode=full
   - Monitor for conflicts
7. Customer Communication
   - If sync down > 1 hour: post status update
   - If sync down > 4 hours: call customer

SLA: Restore connector sync within 30 minutes
```

---

## 2. Maintenance Windows

### Database Migration

**Downtime**: 30 seconds (via hot replica)

**Procedure**:

```
1. Announce maintenance window (1 week notice)
   - Email all customers
   - Set banner on dashboard
2. Prepare new schema
   - Test migration script locally
   - Get approval from lead DBA
3. Create backup
   - Full backup to S3
   - Verify restore works
4. Schedule during low-traffic time
   - Avoid 9 AM - 5 PM any timezone
   - Thursday night preferred
5. Execute migration
   - Create new D1 instance with target schema
   - Replication: old → new (verify lag < 100ms)
   - Swap read traffic to new instance
   - Verify app health checks pass
   - Delete old instance after 24 hours (keep backup)
6. Monitor post-maintenance
   - Watch error rate for 1 hour
   - Watch query latency
   - Check for performance regressions
7. Post-maintenance
   - Send "maintenance complete" email
   - Document what changed
   - Add to changelog

SLA: < 30 seconds downtime
```

---

### Dependency Upgrade (Node.js, Deno)

**Procedure**:

```
1. Test in staging
   - Bump version in package.json
   - Run all tests: npm run test
   - Run e2e tests: npm run test:e2e
   - Measure perf: npm run bench
2. If OK: merge to main
3. Canary deploy to 5% of traffic
   - Monitor error rate, latency
4. If OK: deploy to 100%
5. If issues: rollback immediately
6. Monitor for 24 hours
7. Send upgrade announcement
```

---

## 3. Scaling Operations

### Handle Traffic Spike (2x Normal Load)

**Scenario**: Popular news article about IntegrateWise

**Response**:

```
1. Monitoring alerts fire
   - Request latency > 500ms
   - Error rate > 0.1%
2. Automated scaling kicks in
   - Cloudflare Workers auto-scale
   - D1 connection pool increases
   - No manual intervention needed
3. If still struggling
   - Enable read-only mode for non-critical endpoints
   - Circuit break non-essential features (Reports, Analytics)
   - Prioritize entity reads/writes
4. Notify customers
   - Some features may be slower
   - Estimate time to normal
5. Monitor closely
   - Check for cascading failures
   - Database connection pool < 90%
   - Cache hit rate > 90%
6. Post-spike
   - Analyze traffic patterns
   - Adjust auto-scaling thresholds if needed
   - Review capacity planning

SLA: System remains operational (latency < 5s) under 2x load
```

---

### Pre-planned Capacity Planning

**Quarterly Review**:

```
1. Analyze metrics from past 3 months
   - Peak QPS (queries per second)
   - Peak data storage
   - Peak concurrent users
2. Forecast next quarter
   - Expected customer growth
   - Expected feature usage growth
3. Capacity needs
   - Do we need more D1 capacity?
   - Do we need more KV storage?
   - Do we need more Worker CPU?
4. Procurement + provisioning
   - Contact Cloudflare if needed
   - Test in staging
5. Document new limits
   - Update runbooks with new capacity
```

---

## 4. Disaster Recovery

### Backup & Restore Procedure

**Backup Schedule**:

```
Hourly snapshots: Keep 7 days
Daily snapshots: Keep 30 days
Weekly snapshots: Keep 1 year
```

**Manual Restore**:

```
1. Identify corruption time: T
2. Find snapshot before T
3. Restore from snapshot
4. Verify data integrity
5. Replay transaction log from snapshot to current time
6. Verify customer-impacting entities
7. If any data loss: contact customer
```

---

### Failover Procedure

**When**: Primary region down > 1 minute

**Steps**:

```
1. Detect failure (automatic)
   - Health checks fail
   - Error rate > 50%
2. Automatic failover triggers
   - Traffic rerouted to backup region
   - Database replication lag < 100ms?
   - If no: wait, try again
3. Verify
   - Check that APIs respond
   - Check that data is consistent
   - Run smoke tests
4. Customer communication
   - Brief status update (if > 5 min)
   - Full post-mortem (within 24 hours)
5. Restore primary
   - Once primary region recovers
   - Verify replication lag < 100ms
   - Gradually shift traffic back (canary)
6. Post-incident
   - RCA meeting
   - Action items to prevent recurrence
```

---

## 5. Common Troubleshooting

### App Won't Start

```
1. Check logs: wrangler dev
2. Check dependencies: npm list
3. Check syntax errors: npm run type-check
4. Clear cache: rm -rf node_modules && npm install
5. Check environment variables: echo $CLOUDFLARE_API_TOKEN
```

### Queries Slow (> 1 second)

```
1. Check if query is in hot path
   - Use profiler: npm run profile
2. Add index if missing
   - EXPLAIN QUERY PLAN
   - CREATE INDEX ...
3. Optimize query
   - Remove N+1 queries
   - Use pagination
   - Reduce fetched columns
4. Monitor improvement
```

### Memory Leak

```
1. Check memory usage: node --inspect
2. Take heap snapshot: node --inspect app.js → chrome://inspect
3. Find growing objects
4. Fix leak (usually circular reference or unbounded cache)
5. Test: npm run test
```

---

## 6. On-Call Handoff

**Daily standup** (9 AM UTC):

```
- Previous on-call: Summary of any incidents
- Current on-call: "Ready to go, understood context"
- Incoming on-call: Reviews logs from past 24 hours
```

**Handoff checklist**:

```
[ ] Read incident log for past 24 hours
[ ] Check open alerts
[ ] Verify all services healthy
[ ] Slack in #oncall: "Starting on-call shift"
[ ] Pagerduty: Claim alerts
[ ] Have laptop + internet
[ ] Notified manager of location/availability
```

---

## 7. Status Page

**Public Incident Timeline**:

```
When something breaks that affects customers:

1. Within 5 min: Post "Investigating"
2. Within 15 min: Post "Identified: X" or "Identified: Waiting for info"
3. Within 30 min: Post "Fixing: Y" or "Monitoring: Z"
4. When resolved: Post "Resolved at HH:MM UTC, RCA coming"
5. Within 24 hours: Post full RCA + action items

Examples:
- "We experienced a database connectivity issue affecting Salesforce sync for 8 minutes"
- "Root cause: connection pool exhaustion due to slow queries"
- "Fix: Added query timeout and connection limit"
- "Prevention: Monitoring query performance and alerting on p95 latency"
```

---

## 8. Communication Templates

### Incident Started

```
Subject: [SEV-2] Salesforce Sync Down
To: all-hands, customers

We're investigating high error rates for Salesforce syncs.
Most tenants unaffected. ETA: 15 minutes.

Updates in #incidents Slack channel.
```

### Incident Resolved

```
Subject: [RESOLVED] Salesforce Sync Down
To: all-hands, customers

Issue resolved at 12:34 UTC. Syncs resuming now.
Duration: 8 minutes. Impact: 12 tenants.

RCA meeting Friday 2 PM UTC.
```

---

## Cross-References

- **[Observability](16-OBSERVABILITY.md)**: Monitoring & alerting setup
- **[Deployment](15-DEPLOYMENT.md)**: Rollback procedures
- **[Security](14-SECURITY.md)**: Access control during incidents
