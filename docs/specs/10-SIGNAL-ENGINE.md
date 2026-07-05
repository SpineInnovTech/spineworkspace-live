# 10: Signal Engine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Signal Engine** autonomously detects patterns, anomalies, and opportunities in the Spine data. Signals surface insights to users and drive Twin decision-making.

---

## 1. Responsibilities

The Signal Engine owns:

- **Pattern Detection**: Recurring conditions (e.g., "deals > 6 months stalled")
- **Anomaly Detection**: Outliers (e.g., "contact with 50x normal email volume")
- **Opportunity Scoring**: ML-ranked predictions (e.g., "upsell score")
- **Alert Rules**: User-defined triggers (e.g., "notify if deal lost")
- **Signal History**: Timeline of detected signals
- **Confidence Scoring**: Statistical rigor for each signal

---

## 2. Signal Types

### Rule-Based Signals
```json
{
  "id": "sig_stalled-deals",
  "workspaceId": "wsp_sales-2024",
  "type": "rule_based",
  "name": "Stalled Deals",
  "rule": "WHERE entity.type = 'Deal' AND entity.data.status = 'in_progress' AND days_since_update > 180",
  "severity": "high|medium|low",
  "action": "notify_owner"
}
```

### ML-Based Signals
```json
{
  "id": "sig_churn-risk",
  "workspaceId": "wsp_sales-2024",
  "type": "ml_based",
  "name": "Churn Risk Score",
  "model": "churn_xgboost_v2",
  "features": ["engagement_score", "nps", "support_tickets"],
  "threshold": 0.75,
  "recompute_frequency": "daily"
}
```

### Composite Signals
```json
{
  "id": "sig_urgent-opportunity",
  "type": "composite",
  "components": [
    "sig_stalled-deals",
    "sig_competitor-activity",
    "sig_budget-approved"
  ],
  "combine_logic": "all_present"
}
```

---

## 3. Signal Instance

When a signal triggers:

```json
{
  "id": "sig_instance_abc123",
  "signalId": "sig_stalled-deals",
  "entityId": "ent_deal123",
  "detectedAt": "2024-07-05T12:00:00Z",
  "confidence": 0.92,
  "severity": "high",
  "context": {
    "dealValue": 500000,
    "daysStalled": 187,
    "owner": "usr_bob@acme.com"
  },
  "actions_suggested": [
    "follow_up_call",
    "discount_proposal",
    "escalate_to_vp"
  ],
  "dismissed": false,
  "dismissedAt": null,
  "dismissedReason": null
}
```

---

## 4. Inputs & Outputs

### Inputs
- **Spine Changes** (entity updates, timeline events)
- **Memory Patterns** (learned from Memory System)
- **External Data** (market data, competitor activity)

### Outputs
- **Signal Instances** (detections, confidence, context)
- **Recommendations** (suggested Twin actions)
- **Metrics** (signal health dashboard)
- **Alerts** (notifications to users)

---

## 5. APIs

```
GET /signals
  input: { workspace_id, filter?: "active|all" }
  output: { signals: [{id, name, type, status}...] }

POST /signals
  input: { name, type: "rule_based|ml_based|composite", rule_or_model, severity, action }
  output: { signal_id, created: true }

GET /signals/{signal_id}/instances
  input: { limit?: 100, dismissed?: false }
  output: { instances: [{id, entity_id, confidence, context, actions}...], total: N }

POST /signals/{signal_id}/instances/{instance_id}/dismiss
  input: { reason?: "false_positive|acknowledged|not_relevant" }
  output: { dismissed: true, feedback_recorded: true }

GET /signals/health
  output: { signals_monitored: N, instances_active: M, avg_confidence: 0.X }
```

---

## 6. Events

- `signal.detected` → Twin (propose action), User (notification)
- `signal.dismissed` → Learning (feedback)
- `signal.expired` → Cleanup (instance no longer relevant)

---

## 7. Signal Lifecycle

```
[DEFINED] --data_available--> [MONITORING]
[MONITORING] --condition_met--> [INSTANCE_CREATED]
[INSTANCE_CREATED] --user_sees--> [ACKNOWLEDGED]
[ACKNOWLEDGED] --dismissed--> [DISMISSED]
[ACKNOWLEDGED] --action_taken--> [ACTED_UPON]
[INSTANCE_CREATED] --ttl_exceeded--> [EXPIRED]
```

---

## 8. Failure Handling

- **Data Delay**: Cache last-known state, flag staleness
- **Model Inference Timeout**: Return last-known score with lower confidence
- **Memory Unavailable**: Fall back to rule-based signals only
- **Signal Definition Syntax Error**: Log to admin, disable signal

---

## 9. Builtin Signals (MVP)

1. **Stalled Deals**: No update > 180 days
2. **Churn Risk**: ML model predicts > 75% likelihood
3. **Budget Approved**: Timeline shows approval event
4. **Competitor Activity**: Detected in email or CRM notes
5. **High-Value Pipeline**: Deal > 1M, stage < 50%
6. **Contact Engagement Drop**: Email opens decline 50% WoW

---

## Cross-References

- **[Twin Runtime](06-TWIN-RUNTIME.md)**: Consumer of signals
- **[Memory System](07-MEMORY-SYSTEM.md)**: Pattern source
- **[Operational Spine](02-OPERATIONAL-SPINE.md)**: Data source
