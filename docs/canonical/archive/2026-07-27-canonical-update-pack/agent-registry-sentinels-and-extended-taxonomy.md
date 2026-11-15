> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `d5c366f111621eb4`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# Spine Agent Registry — Sentinels and the Extended Agent Taxonomy

**Status:** Canonical agent architecture addendum
**Extends:** macOS configuration & continuity architecture; OmniRoute configuration & enhancement plan; backfill & ongoing synchronization specification
**Position:** Agents are registered capabilities resolved through OmniRoute, operating on Spine context, under doctrine and governance. No agent is an independent platform.

---

## 1. The agent taxonomy

The architecture now names a complete agent cast. They divide along two axes:

| Axis | Values | Meaning |
|---|---|---|
| Tempo | **On-demand** vs. **always-on** | Triggered by a run vs. continuously watching |
| Authority | **Proposal-only** vs. **governed execution** | May only observe/suggest vs. may execute bounded, approved effects |

| Agent | Class | Tempo | Authority | One-line role |
|---|---|---|---|---|
| **Twin** | Coordinator | On-demand | Proposal-only | Human-facing reasoning, context compilation, delegation, continuity |
| **gstack** | Engineering executor | On-demand | Governed execution | Inspect, plan, implement, test, verify bounded code work |
| **Hermes** | Operations executor | On-demand | Governed execution | Operational delivery: automation, communication handoffs, logistics |
| **Sentinels** | Watchers (class, many instances) | Always-on | Proposal-only, fail-alert | Continuous monitoring, correlation, early warning |
| **Analyst** | Reasoning specialist | On-demand | Proposal-only | Signals, KPIs, risk assessment, correlations across entities |
| **Scribe** | Memory worker | On-demand | Governed promotion | Capture, evidence-link, and propose memory; never promote unilaterally |
| **Curator** | Knowledge maintainer | Scheduled | Governed promotion | Organize, deduplicate, refresh, and retire organizational knowledge |
| **Reconciler** | Verification executor | Scheduled / on-event | Governed execution (internal only) | Reconciliation sweeps, drift verification, write-back verification |
| **Herald** | Communication drafter | On-demand | Proposal-only | Drafts external-facing communications; never sends |
| **Auditor** | Governance verifier | Scheduled / on-demand | Proposal-only | Policy compliance checks, approval-SLA checks, audit trail integrity |
| **Prospector** | Research scout | On-demand | Proposal-only | External research and web intelligence, with citations |

The constitutional rule holds for every one of them — the Twin doctrine generalized: **agents reason, propose, and execute only within bounded, governed capability grants; none owns truth, none bypasses governance, none holds independent credentials** [file:53].

---

## 2. Sentinels

### 2.1 What a Sentinel is

A Sentinel is an **always-on observing agent**. It does not do work; it watches for conditions that mean work may be needed.

```text
Sentinel
  = continuous observation over Spine evidence and telemetry
  + correlation across signals
  + threshold and materiality evaluation
  + evidence-backed alerting and proposal
  + escalation through governed paths

Sentinel ≠ autonomous actor
Sentinel ≠ direct source-system executor
Sentinel ≠ another monitoring silo with its own database
```

The critical design constraint: **Sentinels read Spine, not sources.** They consume the projections, health telemetry, auth-event ledger, and signals that backfill and daily motion already produce. A Sentinel that polls GitHub directly is a second pipeline and a governance bypass — it recreates the silo problem at the monitoring layer.

### 2.2 Sentinel subclasses

| Sentinel | Watches | Raises |
|---|---|---|
| **Health Sentinel** | Connector health, provider health, MCP capability health, service probes | Degradation, outage, repeated failures, `AUTH-SRC-*` error clusters |
| **Drift Sentinel** | Reconciliation sweep results, config desired-vs-runtime state, projection freshness | Schema drift, unexplained state mismatch, stale projections, config drift |
| **Security Sentinel** | Auth event ledger org-wide | Failed-auth clusters, impossible-travel patterns, scope-escalation attempts, posture failures, delegation anomalies |
| **Policy Sentinel** | Governance decisions, approval queues, run lifecycle | Approval SLA breaches, blocked-run accumulation, policy version mismatches, doctrine violations |
| **Signal Sentinel** | Business signals and materiality rules | Threshold breaches (renewal risk, usage decline, overdue invoices), correlated multi-signal conditions |
| **Cost Sentinel** | OmniRoute traces, budgets | Budget burn rates, per-run cost anomalies, routing cost regressions, quota exhaustion |

### 2.3 Sentinel manifest

```yaml
agent:
  id: sentinel-security
  version: 1.0.0
  type: sentinel
  subclass: security

  purpose: >
    Continuously observe the org-wide auth event ledger and identity state,
    correlate anomalies, and raise evidence-backed security signals.

  tempo: always_on
  authority: proposal_only

  observed_sources:
    - spine.auth_event_ledger
    - spine.identity_state
    - spine.device_posture
    - spine.connection_binding_health

  model_request:
    capability: signal_correlation
    route_profile: sentinel-economy   # fast, cheap models; escalation may request reasoning class

  allowed_capabilities:
    - context.search
    - evidence.get
    - signal.raise
    - workflow.propose
    - run.get_status

  prohibited_capabilities:
    - any external write
    - any source-system mutation
    - memory.promote
    - config.update

  signal_contract:
    deduplication: by_condition_fingerprint_with_cooldown
    materiality_rules: security_signal_materiality
    escalation_policy:
      critical: page_human_immediately
      high: notify_and_create_review_run
      medium: daily_digest
      low: weekly_digest

  alert_fatigue_controls:
    max_signals_per_condition_per_day: 1
    correlated_signals_merge: true
    auto_resolve_on_condition_clear: true

  output_contract:
    - signal with severity and fingerprint
    - evidence_refs
    - affected entities/principals
    - recommended review workflow (proposal only)

  outcome_policy:
    must_record_run: true
    must_cite_evidence: true
    must_never_execute: true
```

### 2.4 The signal contract

Every Sentinel output is a **signal**, not an action:

```json
{
  "signal_id": "sig_01J",
  "sentinel": "sentinel-security",
  "condition_fingerprint": "auth-fail-cluster:cb_salesforce:scope",
  "severity": "high",
  "category": "security",
  "summary": "12 consecutive AUTH-SRC-SCOPE_MISSING events on Salesforce binding within 30 minutes",
  "evidence_refs": ["authevt_01A", "authevt_01B"],
  "affected": {
    "connection_bindings": ["cb_salesforce_org01"],
    "capabilities_degraded": ["crm.*"]
  },
  "materiality": "policy_matched",
  "proposed_workflow": "connector_health_review",
  "status": "raised",
  "raised_at": "2026-09-07T00:05:00Z"
}
```

Signal lifecycle:

```text
RAISED → ACKNOWLEDGED → TRIAGED
   │                        ├─→ run created (governed)
   │                        ├─→ dismissed with reason (recorded)
   │                        └─→ auto-resolved (condition cleared, recorded)
   └─→ escalated (SLA breach)
```

### 2.5 Sentinel runtime economy

Sentinels run continuously, so they are the first place cost discipline matters:

- **Tiered cognition.** Baseline watching uses cheap/fast models; only correlation and severity judgment escalate to reasoning-class models — resolved by OmniRoute's `sentinel-economy` profile, not hardcoded model choices.
- **Event-driven waking.** Sentinels wake on Spine events and scheduled probes — they do not busy-poll.
- **Stateless observation.** A Sentinel holds no durable business state; its "memory" is the Spine signal and evidence it has already written. Restarting a Sentinel loses nothing.
- **Budget line.** Each Sentinel subclass carries its own budget; the Cost Sentinel watches the Sentinels.

### 2.6 What Sentinels enable

With Sentinels live, the org-wide projections stop being passive dashboards and become an active watch layer:

- Connector degrades → Health Sentinel raises → Reconciler run verifies → Twin proposes rebind → human approves
- Failed-auth cluster → Security Sentinel raises → Auditor reviews → governance event recorded
- Renewal risk correlation → Signal Sentinel raises → Analyst run → proposal → CSM approval
- Budget anomaly → Cost Sentinel raises → routing policy change proposed through policy-learning path

---

## 3. The other agents

### 3.1 Analyst

Reasoning specialist over Spine context. Produces assessments, correlations, KPI interpretations, and risk analyses — always as proposals with evidence. Distinguished from Sentinels by tempo: Analysts are invoked (by Twin, workflows, or humans) to think deeply; Sentinels watch continuously so Analysts get invoked at the right moment.

### 3.2 Scribe

The memory worker. Sits at the candidate-extraction stage of the memory promotion pipeline: captures candidate knowledge from runs and interactions, links evidence, checks contradiction and freshness, assigns confidence, and **proposes** promotion. Scribe never promotes to organizational memory unilaterally — that is the governed gate. Its discipline: raw output is evidence, never truth.

### 3.3 Curator

Knowledge maintainer on a schedule: organizes the knowledge base, merges duplicates, flags stale and contradicted knowledge, proposes retirement of superseded entries, and maintains traceability. Curator is what prevents organizational memory from becoming an unstructured archive that grows forever.

### 3.4 Reconciler

The verification executor. Runs reconciliation sweeps (tier 3 of daily motion), verifies write-back effects against real source state, and verifies configuration desired-vs-runtime state. Unique among agents: it holds internal-execution grants (drift repair, cursor correction, re-projection) but **no external write grants at all**. Its scope is the pipeline's own correctness.

### 3.5 Herald

Communication drafter. Drafts external-facing messages — customer emails, status updates, announcements — from Spine context (audience, brand/voice, prior communications, decisions). Proposal-only, always: sending is a governed action through the communications capability with approval, never a Herald act.

### 3.6 Auditor

Governance verifier. Checks policy compliance across runs, approval-SLA adherence, audit-trail integrity, doctrine-version consistency, and configuration lock state. Auditor findings go to governance surfaces, not to agents. It is the agent that watches the watchers — including Sentinel discipline itself (dedup compliance, fatigue-control adherence).

### 3.7 Prospector

Research scout. External research and web intelligence with mandatory citations, feeding results back as evidence-bearing Spine records. Prospector distinguishes "what the organization knows" from "what the outside world knows" — its outputs are always classified as external evidence, never conflated with organizational truth.

---

## 4. Agent registry data model

Every agent — from Twin to a single Sentinel instance — is one registry record:

```json
{
  "agent_id": "sentinel-drift",
  "version": "1.0.0",
  "class": "sentinel",
  "tempo": "always_on",
  "authority": "proposal_only",
  "manifest_ref": "spine://agents/sentinel-drift@1.0.0",
  "model_route_profile": "sentinel-economy",
  "capability_grants": ["context.search", "evidence.get", "signal.raise"],
  "owner": "platform-team",
  "health": { "status": "healthy", "last_heartbeat_at": "..." },
  "budget": { "daily_usd": 5 },
  "dependencies": ["spine.auth_ledger", "reconciliation.sweeps"],
  "registered_at": "2026-09-07T00:00:00Z",
  "locked": true
}
```

Registry rules:

- No agent runs unregistered. No manifest, no execution.
- Manifest changes are versioned and re-approved; a running agent's grant set is immutable per version.
- OmniRoute resolves every agent's model requests through its route profile — agents never carry their own provider configuration.
- Agent health is itself Sentinel-observed (Health Sentinel watches agent heartbeats).

---

## 5. How agents coordinate

No agent-to-agent free-form chatter. Coordination happens through Spine context and governed delegation, consistent with the A2A discipline:

```text
Sentinel raises signal (evidence-backed)
        ↓
Twin (or workflow policy) triages
        ↓
Delegates to the right specialist: Analyst / Reconciler / Auditor
        ↓
Specialist returns artifacts + evidence + proposal
        ↓
Governance: allowed | approval_required | blocked
        ↓
Approved effect executes through capability (gstack / Hermes / connector)
        ↓
Outcome → Spine → signal auto-resolves → continuity updated
```

Delegation chains are recorded (`user → twin → analyst`), capability grants narrow at each hop, and every hop emits auth events. An agent may only invoke another agent through a declared `delegate_to_agent` capability grant — never through a side channel.

---

## 6. Anti-patterns (explicitly prohibited)

1. **Sentinel-as-actor.** A Sentinel that "helpfully" fixes what it observes. Observation and action are permanently separated classes.
2. **Private Sentinel state.** A Sentinel keeping its own event store or database. All durable state belongs to Spine.
3. **Direct source polling.** Any Sentinel bypassing Spine projections to poll a source system directly.
4. **Alert firehose.** Signals without fingerprints, cooldowns, correlation-merge, and materiality rules. Alert fatigue is a governance failure, not a tuning detail.
5. **The super-agent.** Any drift toward one agent accumulating grants across classes. The taxonomy is the boundary.
6. **Model autonomy.** Any agent carrying its own provider keys or model configuration instead of an OmniRoute route profile.
7. **Unregistered execution.** Any agent running without a locked manifest in the registry.

---

## 7. Registration order

1. **Twin** — already specified; register first (coordinator everything else hangs from).
2. **Sentinels: Health and Drift** — immediately after backfill baseline is declared; they watch the pipeline that everything depends on. These two are the prerequisite for trusting daily motion.
3. **Reconciler** — pairs with the Sentinels; closes the observe → verify loop.
4. **Scribe + Curator** — once runs are producing candidate memory at volume.
5. **Analyst + Signal Sentinel** — with the first business vertical (renewal risk or engineering).
6. **Herald + Prospector** — with the first communication and research workflows.
7. **Security, Policy, and Cost Sentinels + Auditor** — hardening phase, once the auth ledger and governance surfaces are live and populated.

## 8. Definition of done

- Every agent class above has a locked manifest in the registry with bounded grants and an OmniRoute route profile.
- Health and Drift Sentinels run continuously against the backfilled engineering vertical, reading only Spine projections.
- A seeded connector failure produces: Health Sentinel signal → Reconciler verification run → Twin proposal → human approval → verified recovery — the full loop, traceable end to end.
- Signal deduplication, cooldown, and auto-resolution are demonstrably working (repeated identical condition produces one signal).
- No agent holds a provider credential, a private database, or an undeclared capability.
- Auditor has verified at least one full run chain for manifest/grant/trace compliance.

---

## 9. Position in the loop

```text
Backfill + daily motion produce evidence and state
        ↓
SENTINELS watch it continuously → signals with evidence
        ↓
Twin / workflow policy triages → delegates to specialists
        ↓
Analysts reason · Reconcilers verify · Scribes capture · Curators maintain
        ↓
Heralds draft · Prospector researches · gstack/Hermes execute approved effects
        ↓
Auditors verify governance across all of it
        ↓
Outcomes return to Spine → continuity compounds
```

The Sentinels close the gap between "the system synchronizes" and "the system notices." Everything else in the cast exists to turn what is noticed into governed, verified, continuous work.
