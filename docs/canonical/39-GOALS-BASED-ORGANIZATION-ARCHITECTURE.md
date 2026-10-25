# Goals-Based Organization Architecture

**Class:** DOWNSTREAM IMPLEMENTATION SPECIFICATION — does not amend `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` without ADR.
**Status:** Target contract (revision 2.0)
**Adopted by:** [ADR-2026-10-24-01-goals-based-operating-profiles.md](adr/ADR-2026-10-24-01-goals-based-operating-profiles.md)
**Contract map:** [GOALS-CONTRACT-OWNER-MAP.md](GOALS-CONTRACT-OWNER-MAP.md)
**Source lineage:** Founder goals requirement + consolidated architecture baseline; imported 2026-10-24.

---

## Organization operating models, governed context, Workbench, Twin, and verified outcomes

**Prepared:** 24 October 2026 · Asia/Kolkata
**Revision:** 2.0 — goals-based integration of the supplied architecture
**Purpose:** Incorporate organization-based goals, objectives and source-backed measurement throughout the supplied architecture, preserving its authority, continuity and execution boundaries.
**Classification:** Internal technical reference.
**Inherited repository snapshot (not re-inspected in this revision):** `SpineInnovTech/spineworkspace-live@3f90b45ea2b2bd2145d4b26780f3439bc140cdfb`
**Inherited snapshot dates:** Commit 22 October 2026; reported retrieval 24 October 2026.
**Status:** Complete logical architecture draft and target implementation contract. The source-inspection statements below are inherited from the attached baseline, not new verification. This revision is not a repository audit, build, deployment or production certificate.

## 0. Scope, evidence, and authority

The supplied baseline reports a consolidation of nine repository files, three Library documents or excerpts, and recovered conversation decisions. This revision is grounded in that supplied file, `ARCHITECTURE(1).md`, and the founder’s organization/goals requirement in this conversation. It does not repeat the earlier retrieval or audit. Historical identifiers such as [R01], [L02], [C02] and [S01] are retained as inherited lineage markers; they are not new citations or evidence collected for this revision. Appendix A identifies the revision inputs and their limits.

The baseline reports that the main and dev branches retrieved during its preparation had different commit IDs but the same tree, `15ab7789726dd6894c1d27a9dc77820baac0e6f6`. The repository's later push timestamp is not evidence that main includes every subsequent discussion or deployment. [S01–S02]

Use four separate evidence classes:

| Class | Meaning | What it cannot establish |
|---|---|---|
| Founder decision | Required product behavior and vocabulary | That code or deployment already implements it |
| Canon / ADR / contract | Recorded architectural rule | That every caller and callee obeys it |
| Inspected source | Behavior visible in the specific fetched file/range and commit | Reachability, deployment identity, successful live execution |
| Runtime proof | Dated, environment-bound test and source receipts | Universal compatibility or completion beyond its tested scope |

Latest explicit founder decisions govern intended direction. Conflicting implementation is a gap, not permission to redefine the product. Current source supersedes an old report's description of that same source where a specific change is actually verified. Historical reports remain retained with snapshot and status.

No source code, deployments, credentials, identity configuration, or native chats were changed in this consolidation. Tests and live end-to-end flows were not run.

### 0.1 What this revision changes

The founder requirement is normative: organization operating model must affect operational flows, goal/objective templates, KPI definitions, source requirements and the work presented to people and Twin. Changing dashboard labels alone does not satisfy it. There are two primary categories: **product-based** and **services/consulting-based**.

The detailed schemas, measurement behavior, lifecycle semantics and acceptance criteria added here are **proposed target design**, not assertions about existing implementation. They fill the requested goals-based design within the existing owners. They do not introduce a new authorization plane, a separate analytics product, additional product Twins, or a new deployment platform.

The baseline’s section numbering and mission → objectives → goals → KPIs hierarchy are retained. In this document, an **objective** is a strategic outcome and a **goal** is a scoped, time-bound measurable outcome supporting it. A KPI measures a goal; a task or initiative contributes work. These explicit meanings prevent an unannounced reversal of the baseline’s terminology.

Completeness here means an end-to-end logical contract: entry, organization configuration, evidence capture, measurement, shared work, human/AI participation, authorization, execution, remeasurement and verification. Physical migrations, exact API schemas and enum names must be reconciled with the implementation before code changes. No new runtime success is claimed.

---

## 1. Product constitution and naming

**SpineWorkspace is the business-context workspace where humans and AI work together.**

Its constitutional structure is:

```text
SpineWorkspace
  = Human Workbench
  + AI Workbench
  + Shared Business Context
  + Separate Human and AI Continuity
  + Governed Work and Execution
```

The Human Workbench is the main working place. The AI Workbench is the governed operating environment for Twin and authorized agents. **Twin is one dynamically role-mapped product capability**, not a collection of separately branded “Founder Twin,” “Customer Success Twin,” or “Engineering Twin” products. Domain specialization changes Twin's context and permitted capabilities, not its identity. [R01; C02; C12]

Spine InnovTech is the corporate identity recorded in current canon. This document does not verify legal incorporation. Several subordinate files and manifests retain Spine InnovLabs references; those are naming drift rather than an alternative product architecture. The supplied baseline records compact `SpineWorkspace` naming in recovered canon; it also preserves the older spaced display form. This revision uses “Spine Workspace” in its title and explanatory prose, without treating that editorial choice as a new naming ADR. Existing identifiers, filenames and source history are retained. [R01–R03; R09; C09]

The central invariant is:

> Shared business reality; separate participant continuity; governed promotion between scopes.

Existing source systems remain authoritative for the records they own. Spine owns the governed linked context, work coordination, approved knowledge, provenance, and continuity needed to act across those systems. It is neither an unrestricted replica of every source nor a replacement for every source's authorization model. [R01; R04]

### 1.1 Organization-first, goals-directed work

Add a business operating context to the constitution without changing its components:

```text
Organization operating model + offerings + industry
 -> mission -> objectives -> goals -> governed measurements
 -> role/account responsibilities -> shared Work
 -> permitted execution -> verified effects -> measured outcomes
```

A product profile and a services profile share the same Fabric, Workbench, Twin, memory boundaries, capability framework and execution path. Their operating workflows, important entities, KPI definitions and goal templates differ. Templates are defaults to review, not authority or universal claims about an organization.

Industry is distinct from operating model. A product offering need not be a subscription SaaS product; a services offering may be a project, retainer, consulting engagement or managed service. An organization may activate both categories for different units or offerings without creating a third primary category, another tenant, or another product.

Keep three meanings distinct: the tenant/subscriber boundary; the organization operating Spine; and a customer business account. The customer’s operating profile and desired outcomes can inform Account Success, but must not overwrite the operating organization’s own goals or become an identity grant.

---

## 2. Complete logical architecture

This map expresses logical responsibilities. A box is not necessarily one deployed Worker or one database.

```text
SITE / DIRECT WORKBENCH / COMPATIBLE HOST ENTRY
                         |
               ONE AUTH / ONE ACCESS
       verified identity, membership and authority
                         |
           ORGANIZATION OPERATING PROFILE
       Product | Services & Consulting; offering/unit
                         |
          MISSION -> OBJECTIVES -> GOALS
             KPI definitions, targets, owners
                         |
          BUSINESS ROLE / DOMAIN ONBOARDING
          inherit profile; compose useful My Work
                         |
        +----------------+----------------+
        |                                 |
  HUMAN WORKBENCH                    AI WORKBENCH
  pages / canvas / work              one role-aware Twin
  evidence / approvals              governed specialist agents
        |                                 |
  personal continuity               AI working continuity
        +-------------+-------------------+
                      |
          PROJECTION ENGINE / CANVAS
    authorized account + Work + goal/measurement context
                      |
                 SPINE FABRIC
     operating profiles / objectives / goals / KPIs
     facts / evidence / entities / signals / shared Work
     decisions / lineage / accepted organization knowledge
                      ^
             GOVERNED WRITERS / PIPELINE
        +-------------+-------------------+
        |             |                   |
    FLOW A          FLOW B             FLOW C
 structured facts   evidence       cognitive candidates
 normalize/map      parse/link        triage/review
        +-------------+-------------------+
                      ^
            FLOW D: AUTHORIZED BINDINGS
      consent / source ownership / policy / eligibility
                      ^
          EXPOSED HOST / PROVIDER ECOSYSTEM
    apps / tools / APIs / MCP / plugins / skills / agents
       events / models / repositories / documents

MEASUREMENT LOOP WITHIN FABRIC + PIPELINE
 Facts/evidence -> metric bindings -> versioned observations
 -> goal evaluations -> signals -> prioritized Work

ACTION LOOP THROUGH EXISTING AUTHORITY OWNERS
 Work -> capability intent -> pinned route -> Governance
 -> independent human approval when required -> Hermes
 -> source operation -> independent observation -> reconcile
 -> canonical commit -> projection/continuity refresh
 -> subsequent evidence -> remeasure goal -> next Work

Spine Network MCP: governed semantic host entry.
Continuity Bridge: scoped work/context handoff and resumption.
Neither transport grants access or bypasses canonical writers.
```

The design separates experience, context, capability, authorization, execution, and outcome closure. Do not merge these into a single “AI orchestrator.” Twin, specialist agents, model routing, Capability Fabric, Governance, and Hermes have different responsibilities. [R01–R03]

### 2.1 Closed-loop outcome logic

There are two related loops, not one success flag. The **operational loop** establishes what authorized work executed and what changed in the source. The **business-outcome loop** establishes whether later eligible measurements satisfy the goal. Task completion, approval, provider acknowledgement, successful reconciliation and goal achievement remain distinct.

For example, creating an approved escalation proves that an escalation was created. It does not prove that technical reliability improved, the customer accepted a deliverable, or the account renewed. Those outcomes need their own measurements and evidence. All stages preserve the organization profile version, goal version, metric definition, account/Work reference and evidence lineage.

---

## 3. Entry, identity, tenancy, and onboarding

### 3.1 Two entry journeys, one authority model

**Direct entry:** company/product website → sign up or sign in → verified One Auth session → tenant/workspace membership → role/domain profile → Workbench.

**Host entry:** compatible host/plugin connection → supported authentication and consent → One Access → authorized tenant/workspace installation → governed host context or Workbench.

The latest ChatGPT journey requirement is to support “Continue with ChatGPT” and register ChatGPT as the user's first connected host when that supported flow is used. This is a founder requirement, not a claim that a generic ChatGPT identity provider, full native-tool discovery, or inference delegation is already implemented. Identity verification, host installation, connector exposure, and executable model routes are separate proof obligations. [C02; R03]

### 3.2 Server-derived authority

A request must resolve a verified principal and authorized membership before loading tenant-specific business context. A client-selected tenant, role, domain, host, or view is a request for scope, not a grant.

The logical authority envelope must carry enough information to constrain both Workbench and Twin:

```text
principal / actor type
tenant + workspace + membership
role + domain + department + industry profile
record / account / Work scope
application and capability entitlements
purpose + consent + delegation ceiling
connection binding + host/provider ownership
policy version + expiry / revocation state
```

These are semantic requirements, not a claim that the repository has one exact interface with these field names. Human and AI views derive from the same verified policy basis, but a human's approval privilege does not automatically transfer to an AI actor. [R01; L02; D04–D05]

### 3.3 Business-first onboarding without an integration gate

The business profile begins with the organization’s operating model, then industry/offering context, organizational objectives and goals, and the member’s responsibilities and role/domain. Resolve verified identity and membership before exposing an organization’s configuration. Collect only the information needed to compose useful My Work; discovery, connection enrichment and deeper hydration continue in the background. Invited members inherit the approved organizational profile rather than redefining it.

Do not make users configure YAML, choose internal Workers, understand MCP, select an exhaustive model list, or finish every integration before seeing their Workbench. If required context or capability is absent, show the actual missing coverage; do not fabricate populated business state. [C02; C07; R02–R03]

### 3.4 Configuration is not membership

Reviewed declarative configuration compiles at platform boot into an EffectiveConfiguration. Bootstrap configuration describes allowed platform behavior; runtime membership and grants determine what a tenant and actor may access.

```text
Git config -> validate / merge / resolve / enforce invariants
           -> EffectiveConfiguration / env_config_sha
           -> services start against compiled contract

Host observations -> normalize / diff / propose -> host_discovery_sha
                  -> consent + policy review -> permitted binding
```

Discovery cannot rewrite the bootstrap authority contract or grant access merely by producing a manifest. Customer Zero is an ordinary tenant, never a default fallback for an unresolved production identity. [R01–R03]

### 3.5 Organization profile and goal setup

For a new organization, an authorized owner establishes the operating profile and approves initial goals. For an invited member, onboarding presents the existing profile and assigned responsibilities; it must not ask that member to redefine corporate strategy or acquire administrative rights by choosing a role.

| Setup stage | Captured business context | Result / guardrail |
|---|---|---|
| Organization | Primary category; active product/services offerings or units | Versioned operating profile; no change to tenant grants |
| Business context | Industry, offering, commercial/delivery model | Applicable templates rather than SaaS-only assumptions |
| Direction | Mission, objectives, scoped goals, owners and period | Draft goals reviewed by authorized business owners |
| Measurement | Baseline, targets, KPI definitions and source needs | Distinguish configured from actually measurable |
| Responsibilities | Role, domain, account allocation and contribution | Authorized My Work and matching Twin context |
| Source coverage | Eligible source/field mappings and freshness | Measured, partial, stale or awaiting connection—not invented values |

Collect a minimal profile at entry and progressively refine it. Missing sources must not block entry to Workbench. A user can see an unmeasurable goal, its missing inputs and the permitted work needed to connect them, without seeing a false zero.

### 3.6 Profile ownership and effective dates

The proposed operating-profile contract carries organization/tenant identity, applicable unit or offering, primary category, active categories, industry, delivery/commercial model, template versions, effective dates, owner and approval/version metadata. These are business configuration fields, not a new authentication token.

Membership determines who may view, propose or approve changes to profiles, goals, targets and metric definitions. Members may contribute to an objective without being allowed to alter its target. Customer-specific success objectives and internal organization goals use explicit separate scopes and owners.

A profile change creates a new effective version. It must not silently replace historical goals, reclassify old observations, or remove ongoing services work when the primary category changes to product. Review affected templates, mappings and targets before applying the new version.

---

## 4. Connected ecosystem, discovery, and binding lifecycle

“Host” retains the broad ecosystem meaning in the founder's baseline: AI providers/runtimes and host environments, developer tools, and already integrated business systems. Their exposed capabilities differ. Model availability, a SaaS API, a host-native connector, and a delegated execution adapter are not interchangeable technical objects. [L02; C12]

Discovery covers provider/connector, object/schema, event, capability, MCP server/tool, agent, model/runtime, and health observations. It can use explicit adapters, supported metadata, authenticated estate reports, and integration records. It must not claim private host inventory or credentials simply because Spine Network was installed. [R03; L02]

The lifecycle must distinguish:

```text
declared / observed
  -> discovered
  -> identity and ownership established
  -> consented / policy-eligible binding
  -> adapter reachable and healthy
  -> executable for this actor and purpose
  -> revoked / expired / degraded when conditions change
```

This is a normalized explanatory lifecycle, not a new prescribed enum.

Connection ownership stays with the controlling host/provider/customer. Spine manages references, scope, eligibility, routing and continuity. A host-native Gmail connection is not automatically callable from another host. Valid cases include owner-executed operations, explicit delegated routes, or independently authorized managed-provider routes. Undelegated private connections remain unavailable. [L02, particularly the owner/delegation boundary; D08–D10]

Capability resolution prefers an eligible host-controlled route, then an authorized managed provider, then an explicitly authorized native route. **Authorization denial is terminal.** A provider outage may justify another policy-approved route; denial must not trigger credential shopping or a privilege-expanding fallback. The execution route approved by Governance must remain pinned or be reauthorized. [R01–R03]

### 4.1 Goal-aware discovery and measurement bindings

Discovery is informed by what must be measured. A goal template expresses required facts or evidence—such as an agreed milestone date, accepted deliverable, eligible activation event or unresolved critical incident. Discovery then identifies authorized sources that could supply them. A source becoming discoverable never authorizes collection.

A **metric source binding** maps an approved metric definition to canonical fields/events, source authority rules, identifiers, filters, aggregation window and refresh expectations. It is separate from a **connection binding**, which controls whether the source can be accessed. Both are required for a live measurement. Multiple providers can supply one metric; one provider can contribute to several metrics.

The binding review must establish the scope, source of authority, cross-system entity mapping, field availability, temporal meaning, completeness and permitted use. Email-derived candidate acceptance, for example, is not interchangeable with an authoritative acceptance record unless a reviewed evidence rule makes it eligible. Unknown field mappings remain proposed, not active.

Revocation disables new collection and execution immediately according to the authoritative grant. Existing observations retain their historical evidence subject to retention/consent policy, but current evaluations must show lost coverage or staleness. A revoked connector must not be replaced by a broader credential without authorization.

---

## 5. Four flows and truth formation

| Flow | Purpose | Authorized output | Forbidden collapse |
|---|---|---|---|
| **D — Binding/control** | Resolve identity, tenant, consent, host/connection ownership and policy | Eligible routes, grants, ingestion boundaries, health | Discovery itself grants execution or inserts business facts |
| **A — Structured context** | Normalize source records, identifiers, fields, relationships and lifecycle | Source-attributed canonical operational context | Provider payload becomes unqualified organizational knowledge |
| **B — Unstructured evidence** | Preserve and process documents, communications and artifacts | Original objects, extracts/chunks, evidence references and entity links | An embedding or summary replaces source evidence |
| **C — Cognitive continuity** | Capture permitted interaction, reasoning outputs and continuity | Scoped working memory or reviewed promotion candidates | AI confidence automatically creates organizational truth |

Flow D arms the route before A, B, or C accepts business/cognitive payload. This is an authorization prerequisite, not a mandatory user-facing technical wizard. [R02–R03]

### 5.1 Flow A: structured facts

```text
provider event / API / sync
 -> Gateway authentication and tenant gate
 -> Loader and flow routing
 -> parse / validate / normalize / field mapping
 -> entity identity and relationship resolution
 -> deduplication / version / trust / staging
 -> governed canonical writer
 -> projection invalidation
```

Adaptive schema work proposes entity shapes, mappings, relationships, and compatibility changes from discovery and samples. Schema generation/orchestration does not automatically authorize a breaking schema migration or promote arbitrary conversational statements. [R02]

### 5.2 Flow B: evidence and retrieval

```text
email / message / document / file / meeting artifact
 -> authorized capture
 -> parse / classify / extract / enrich with provenance
 -> original object + bounded chunks / embeddings
 -> evidence/knowledge references
 -> links to accounts, entities, Work, goals and decisions
 -> authorized assembly
```

An Account 360 may combine A and B in a projection while preserving their origins. Conflicting evidence should remain explainable; an unstructured statement does not silently overwrite an authoritative structured field. Retrieval similarity is a candidate-selection signal, not proof of correctness or permission. [R02–R04]

### 5.3 Flow C: cognition, triage, and promotion

```text
permitted user / Twin / host interaction
 -> bounded capture
 -> classification, redaction, provenance and entity linking
 -> personal or AI continuity / candidate memory
 -> deliberate sharing or policy/human review
 -> Governance decision
 -> Pipeline promotion when accepted for org scope
 -> versioned organizational memory + refreshed permitted recall
```

**Triage classifies. Governance decides. Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.** Source facts accepted under deterministic validators and AI-derived hypotheses have different acceptance semantics. [R01–R03; L01]

### 5.4 Feeding goals without creating a fifth intake flow

Measurement is a governed derivation over A/B/C, armed by D—not a new ungoverned ingestion channel. Flow A provides validated structured observations. Flow B provides source-linked evidence under an approved eligibility rule. Flow C may suggest a goal, mapping, explanation or forecast, but that suggestion is not a measured fact.

```text
Authorized input -> source/record version -> canonical fact or evidence
 -> approved metric source binding -> deterministic calculation
 -> versioned metric observation -> goal evaluation
 -> signal and proposed Work -> authorized projection
```

Persist source event identity, event/effective time, receipt/observation time, canonical entity mapping and version. Deduplicate repeated events. Preserve deletions, corrections and late arrivals; recompute affected observations and evaluations with new versions rather than overwriting audit history.

A missing event is not automatically evidence that an event did not occur. Watermarks, source coverage and observation-window completeness determine when a measurement can be treated as final. Reconciliation-triggered refresh updates only the affected account, metric windows, goals and projections within authorized scope.

Adaptive schema agents may propose changed mappings; they cannot silently alter a KPI formula, denominator or target. A metric-definition change needs its own version and review before it affects goals.

---

## 6. Spine Fabric, entities, and shared Work

The Fabric links source-backed facts, business relationships, evidence, Work, decisions, continuity references, capability understanding and approved organizational knowledge. It is a governed business substrate, not the name of a single database.

The semantic chain is:

```text
organization operating model + industry + offerings
 -> mission -> objectives -> goals -> KPIs / targets
 -> accounts and other business entities
 -> signals / risks / opportunities
 -> Work -> proposals -> decisions -> execution
 -> verified outcome -> measured impact -> next Work
```

Only persisted or evidenced relationships should appear as facts. Missing goal/KPI links are gaps, not a license to invent alignment. [R01; R06]

For Account Success and Technical Account Success, the common anchor is a tenant-scoped business `account_id`, with durable `work_id` for coordination. Distinguish a business account from a tenant subscription account and an external provider login/account. Maintain provider IDs, source links, provenance, freshness and reconciliation references.

Other domains can involve projects, employees, contracts, invoices or incidents. Account anchoring should link relevant work without fabricating a customer relationship for unrelated objects. The founder's account-centric projection requirement and the generic entity model should be reconciled in explicit domain contracts rather than silently forcing every entity into CRM semantics. [L01; R06; D15]

Work records preserve the objective, owner/current holder, status, related entities, evidence, proposal/decision references and observed outcomes. Agents cooperate through shared Work/context/evidence state rather than repeatedly retelling an entire conversation. [R01; R03]

### 6.1 Organization operating profiles and operational flows

These are proposed starter templates. The organization approves applicability; a profile must change relevant operational work and measurement contracts, not only headings and icons.

| Design dimension | Product-based organization | Services / consulting organization |
|---|---|---|
| Value-delivery focus | A repeatable product and its customer outcomes | An engagement, service or deliverable and its customer outcomes |
| Operating flow | Discover demand → build/release → acquire → onboard → adopt → retain/expand where applicable | Qualify → scope/propose → contract → staff → deliver → accept → invoice/collect → extend where applicable |
| Primary entities | Product, release, entitlement/order/subscription, account, usage and feedback | Engagement, statement of work, project, resource allocation, milestone, time entry and deliverable |
| Example objectives | Faster customer value, stronger adoption, better reliability, durable customer relationships | Predictable delivery, accepted outcomes, sustainable delivery economics and effective capacity |
| Goal evidence | Eligible product events, account/cohort data, commercial records and incidents | Agreed scope/dates, deliverable acceptance, approved effort/cost records and commitments |

An offering’s commercial and delivery model refines these templates. Recurring-revenue KPIs apply to eligible subscription business, not all products. Utilization applies where an approved working-capacity model exists, not every service role. Common measures such as commitments met or evidence coverage can apply to both profiles with explicit definitions.

For a hybrid organization, scope observations and targets to the relevant offering or business unit. Consolidated reporting uses a reviewed aggregation rule. Do not combine subscription retention, project margin and implementation acceptance into one unlabeled score.

### 6.2 Canonical goal and measurement objects

The following are logical contracts to map to existing entities/tables, not instructions to create duplicate stores.

| Object | Required meaning and key relationships |
|---|---|
| OrganizationOperatingProfile | Organization/unit/offering, primary and active categories, industry, commercial/delivery model, approved template versions and effective dates |
| Objective | Strategic outcome, owner, organizational or customer scope, time horizon and links to mission/parent objectives |
| Goal | Scoped measurable outcome supporting an objective; owner, period, state, relevant account/entity references and success criteria |
| MetricDefinition | Versioned formula/aggregation, unit, eligible population, dimensions, time semantics, direction, quality requirements and input schema |
| MetricSourceBinding | Approved mapping from eligible canonical facts/evidence to a definition; source/field authority, filters and binding revision |
| GoalMetricTarget | Goal-to-metric link with baseline, target or band, weight/required status, period, evaluation policy and approval history |
| MetricObservation | Computed value or unavailable result, numerator/denominator where relevant, observation window, evidence, completeness, freshness and versions |
| GoalEvaluation | Evaluation of a goal against pinned target/metric/observation versions; result, uncertainty, missing requirements and evaluation time |
| ContributionLink | Typed relationship from a goal to another goal, initiative, Work or commitment; owner and declared contribution/rollup rule |
| OutcomeEvidence | Verified source effect or measured business result, with its category, scope, provenance and connection to Work/goals |

A metric can serve multiple goals without duplicating its underlying observations. A goal can depend on multiple metrics with explicit required/optional criteria. An objective is not automatically achieved because one linked goal improves. Customer goals, internal goals and role-level contributions remain separately owned and scoped.

The hierarchy is a governed graph with a readable primary structure: mission → objectives → goals → KPIs/targets. Contribution links may cross domains and roles; hierarchy/rollup edges must be cycle-checked. Link types distinguish “contributes to,” “measures,” “depends on” and “correlated with.” None implies proven causation by itself.

### 6.3 Minimum measurement contracts

```text
MetricDefinition
  metric_id, definition_version, tenant_id, owner
  applicable_operating_profiles, entity_type, allowed_dimensions
  formula_or_aggregation, input_schema, output_unit
  population_and_exclusions, cohort_rule, denominator_rule
  reporting_window, event_time_rule, timezone, calendar
  currency_and_conversion_rule_when_applicable
  freshness_limit, required_coverage, late_data_policy
  evidence_eligibility, field_policy, effective_dates

GoalMetricTarget
  goal_id, goal_version, metric_id, definition_version
  scope, baseline_value_and_window, target_value_or_band
  direction, evaluation_window, due_date, sustain_requirement
  required_or_optional, contribution_weight_when_used
  owner, approver, effective_version, change_reason

MetricObservation / GoalEvaluation
  tenant_id, scope_refs, period, definition_version, binding_version
  value_or_unavailable, numerator, denominator, unit
  source_versions, evidence_refs, event_watermark, calculated_at
  freshness, coverage, conflict_and_quality_status
  target_version, evaluation_rule_version, result_and_explanation
  supersedes_version, trace_id
```

These field lists are semantic requirements, not production interface declarations. Tenant identity is server-derived. User-selected scope must be authorized. Formula changes and target changes are distinct versioned events. A target must not be moved retroactively merely to turn a failing goal green.

Definitions must specify where counting happens: user, account, deployment, service instance, milestone, engagement or organization. Entity resolution must occur before cross-tool aggregation. An account represented in both a CRM and support system is not two customers. A reopened incident, reversed acceptance or corrected source record must have explicit measurement treatment.

### 6.4 Deterministic calculation and evaluation

Calculation belongs to governed Fabric/Pipeline derivation, using reviewed typed expressions or approved calculation functions. Do not execute arbitrary model-generated code, SQL or JavaScript from a formula field. Validate units, allowed dimensions, denominators, date windows, overflow and currency compatibility. Twin can explain or propose a definition; it cannot replace the calculation with a plausible answer.

For a continuous increasing goal with baseline B, target T and observed x:

```text
progress = clamp((x - B) / (T - B), 0, 1), provided T > B
```

For a continuous decreasing goal:

```text
progress = clamp((B - x) / (B - T), 0, 1), provided B > T
```

Keep the raw value and overshoot even when the displayed progress is capped. No valid baseline means no invented baseline-based progress; show the observation and target without a percentage. Equal baseline/target, invalid direction, missing windows and zero denominators require explicit rule validation or unavailable state.

A range target is evaluated against its bounds and any required sustained period. A Boolean/milestone goal requires the specified acceptance evidence. A maintenance goal is evaluated over its eligible reporting window, not treated as “finished forever” after one passing sample. A forecast is labeled separately and never substitutes for an observation.

For illustration only, reducing time-to-value from 30 to 10 days with an eligible observed value of 20 days yields 50% baseline-based progress. This is arithmetic illustrating the rule, not a target, observed result or benchmark for Spine or a customer.

Aggregate ratios from eligible underlying numerators and denominators where the definition requires it; do not average percentages indiscriminately. Weighted goal rollups require approved weights, compatible meaning and clear coverage. Missing child measurements make a rollup partial or unavailable according to its explicit policy; they are not silently dropped to improve the score. Count a contribution only once in the same rollup path.

### 6.5 Starter KPI library: product profile

| KPI / outcome measure | Proposed calculation or evidence rule | Scope / quality caveat |
|---|---|---|
| Activation rate | Eligible accounts completing a defined activation event within N days / eligible accounts whose N-day window has matured | Pin cohort, activation definition, exclusions and late events |
| Time-to-value | Elapsed time from agreed start to qualifying value event; report chosen distribution statistic | Keep unresolved accounts visible; state censoring/exclusion treatment |
| Product adoption | Eligible accounts/users meeting the approved usage criterion / eligible population | Usage availability is not adoption; define threshold and observation window |
| Gross/net recurring retention | For an eligible recurring cohort, compare retained recurring value with opening value; net includes allowed expansion | Exclude new-customer value; pin contraction/churn, currency and cohort rules |
| Customer commitment attainment | Qualifying commitments accepted by agreed date / commitments due in the window | Preserve agreed-date versions and evidence of acceptance |
| Technical reliability | Valid successful requests/events / eligible total, or approved SLO measure | Requires correct account/service attribution and complete denominator |

These definitions are template directions. The active organization/offering must review them before use. A product sold through orders or perpetual licenses needs an appropriate commercial metric instead of silently receiving recurring-revenue measures.

### 6.6 Starter KPI library: services / consulting profile

| KPI / outcome measure | Proposed calculation or evidence rule | Scope / quality caveat |
|---|---|---|
| On-time milestone acceptance | Milestones accepted by agreed due date / eligible milestones due | Version scope and dates; task completion alone is not client acceptance |
| Delivery cycle time | Elapsed time between agreed start and qualifying accepted deliverable | Show open items and definition of paused/excluded time |
| Billable utilization | Approved billable hours / eligible available hours | Define role, calendar, leave and capacity; restrict labor detail |
| Engagement margin | (Recognized engagement revenue under approved policy − attributable cost) / that revenue | Organization-defined management metric; restricted inputs and currency rules |
| Effort/scope variance | Actual eligible effort or cost compared with approved baseline/change orders | Separate approved scope change from unexplained overrun |
| Service commitment attainment | Eligible fulfilled/accepted commitments / eligible commitments due | Link contract/service commitment and independent evidence |

Collection, renewal or expansion measures can be added where relevant to the services commercial model. Do not use invoiced, collected and recognized amounts interchangeably. Where source coverage or a reviewed definition is missing, the metric remains unmeasurable rather than approximated as fact.

### 6.7 AS/TAS measurement across both profiles

Account Success and Technical Account Success share an account and outcome graph, not necessarily every source field. For a product account, AS may emphasize adoption, commitments and renewal evidence; TAS may emphasize integration readiness, incidents and technical blockers. For a services engagement, AS may emphasize accepted outcomes and engagement commitments; TAS may emphasize implementation milestones, service reliability and technical acceptance.

Shared customer outcomes link to both role contributions. A reliability incident can threaten a customer’s adoption goal and an internal retention objective, but the threat is an evidenced risk relationship—not proof that retention has already changed. Financial detail remains restricted even when its allowed business-impact category is visible to a technical role.

Health scores and goal attainment are different derived objects. A health score requires a reviewed rule, input coverage and explanation. Do not derive green health from missing telemetry, or mark every objective achieved because a composite score improved.

### 6.8 Evaluation history, missing data and corrections

An observation records both the business-effective window and when the system knew it. Reports must distinguish “as known then” from “restated with later evidence.” Late events, source corrections, changes to mapping and backfills produce traceable replacement versions; they do not erase previous evaluations or approval context.

Measurement semantics must distinguish valid/current, partial, stale, conflicted, unavailable and provisional. Map these meanings to existing status contracts rather than inventing conflicting enums. A numeric zero requires valid evidence and an eligible denominator where applicable. Freshness and coverage are not the same as statistical confidence.

Goal lifecycle is also separate from measured status. Draft, active, paused, reviewed, completed and retired are lifecycle meanings to map to ratified contracts. Business owners may close a goal as abandoned or superseded without calling it achieved. A reopened incident or revised observation can invalidate an earlier evaluation; preserve history and create follow-up work where policy requires it.

### 6.9 From goals to prioritized Work and measured outcomes

Signals arise from explicit goal/evaluation rules: unfavorable deviation, approaching due date, stale evidence, unresolved conflict, blocked dependency or an authorized opportunity. A signal must name the affected goal, supporting observations, rule version and account/entity scope.

Prioritization can consider business impact, urgency, evidence quality, dependencies, reversibility and available capability. Make the rationale visible. A configured priority is a recommendation, not new permission or a causal guarantee. Twin may propose remedial Work only inside its delegated scope.

Link each initiative, commitment and Work item to the goals it intends to support, expected operational effects and expected business effect. Verify execution through Hermes/readback first. Later measurements establish whether the business criterion was met. Attribute causality only when justified by an explicit method; otherwise say the work contributed or preceded an observed change.

For combined AS/TAS work, the same durable work_id carries role-assigned tasks and shared permitted evidence. CSM and TAM continuity may differ, but goal/evaluation versions and verified outcomes must not fork into independently edited role copies.

---

## 7. Memory: three authorities, multiple lifecycle scopes

| Authority plane | Includes | Boundary |
|---|---|---|
| Personal contextual continuity | Private preferences, notes, brainstorming and user continuity | User- and tenant-scoped; no default organization-wide retrieval |
| AI continuity | Agent/session/task state, hypotheses, tool observations and resumable progress | Scoped to participant and authorized work; not canonical truth |
| Organizational memory | Accepted decisions, knowledge, commitments and verified outcomes | Approved, attributed, classified, versioned and role/record restricted |

The five-scope vocabulary refines lifecycle rather than creating five products: personal; conversational; agent working; organizational staging; organizational published. Session/work/entity namespaces may refine retrieval within those authority planes. [R01; L01; L02]

Important distinctions:

- Staging is not approved publication.
- “Organization” scope does not mean every employee can read every field.
- Personal disclosure to an assistant is not consent to public or company-wide knowledge.
- A derived summary must retain provenance, scope and uncertainty.
- A continuity handoff transfers authorized work context, not raw host-private memory or private reasoning traces.

Physical storage choice does not itself enforce these rules. Isolation must survive ingestion, retrieval, embedding search, context assembly, cache keys, action proposals and audit views. [R01–R04]

### 7.1 Goal context and memory ownership

Approved organizational objectives, goals and measurement definitions are governed business configuration; their authoritative values must not live only in chat memory. Private aspirations, draft targets and brainstorming remain personal unless explicitly submitted for organizational review. Twin hypotheses about why a KPI changed remain AI continuity or staged interpretations until reviewed under the existing promotion rules.

An observed metric is a derived source-backed record, not automatically published organization memory. An accepted lesson about an intervention may become organization knowledge through Triage → Governance → Pipeline, with references to the underlying observations and approved decisions.

Goal versions and Work references may be carried in continuity. Materialized private notes, hidden model reasoning, secrets or unauthorized cost data may not be added merely because they help explain a goal. A revoked membership must remove future recall access as well as UI access. Retrieval, embeddings, cached evaluations and audit views must preserve the original field and record restrictions.

---

## 8. Projection Engine, Workbench, and role-aware Twin

### 8.1 One context composer

The Projection Engine is the sole authorized composer of workspace context and views. Its inputs include verified principal/membership, the approved organization operating profile and offering, role, department, industry, objectives and goal responsibilities, selected Work/account, versioned KPI evaluations, relevant sources, connector/capability availability, preferences and policy. A changed lens never widens grants. [R01–R03; R06]

The canonical Canvas path is:

```text
browser
 -> Workbench edge / BFF
 -> PROJECTION_CANVAS service binding
 -> query({ op: "canvas" }) with verified authority
 -> profile + composed view + active context + authorized nav counts
 -> Workbench rendering
```

This is the intended ownership path, not a claim that every legacy route has converged onto it. Missing providers, unavailable slices, stale records and incomplete reconciliation must be visible. [R03–R04]

### 8.2 Workbench experience

Workbench is a persistent working environment, not a dashboard plus an unrelated chat widget. The latest experience direction is document-first and block-based: pages/subpages, rich text, connected tables and views, evidence/context blocks, comments, attachments, formulas and capability-backed actions. Table, Canvas, Graph, Documents and Twin modes should retain the active account and Work rather than fork context. [C16; C18; R04]

Common work navigation includes Home, My Work, Inbox, Tasks, queues, Approvals, notifications, recent/favorite work, communications and personal knowledge. Role/domain projections supply the authorized operational view. Personal/Team/Organization are scope requests checked against actual access, not unrestricted browse modes. [R03]

The surfaced domain vocabulary includes Executive & Strategy; Sales & Pipeline; Revenue Operations; Customer Success; Customer Support; Marketing & Demand Generation; Finance & Billing; Operations & Process; Product & Adoption; Engineering & Delivery; People & Talent; Legal & Compliance; and Platform & Administration. Treat Platform administration separately from business-domain projections; historical “12 domains” and broader counts should not be advertised as identical. This vocabulary is not a verified live menu inventory. [C00; L03]

### 8.3 One Twin, dynamically mapped

Twin receives the same governed business basis as the human, augmented with permitted AI continuity and a bounded delegated capability set. It explains, investigates, drafts, coordinates specialists and proposes work. It does not become a separate authority because it has a role label.

A useful bounded context package includes:

```text
verified principal / tenant / workspace
authorized selection and current Work
business context and evidence references
scoped memories and knowledge
freshness, uncertainty and missing coverage
policy and delegation envelope
eligible capabilities and required approval classes
```

Specialist agents can have different skills and responsibilities without becoming separate product Twins. Discovery, Schema agents, Triage, context assembly, adaptive tuning, domain agents and Hermes execution remain distinct responsibilities. Older Coworker-as-separate-layer language is superseded by the canon's Twin definition; its lingering “unresolved” row is a documentation conflict. [R01; C02; F05]

### 8.4 Goals-aware projection contract

Extend the existing Canvas/context composition, not create a second dashboard data plane:

```text
Existing authorized Canvas response
  + operating_profile_ref and effective version
  + permitted objectives, goals, targets and ownership
  + relevant KPI observations and evaluation versions
  + evidence coverage, freshness and missing-source explanations
  + goal-to-account / goal-to-Work contribution links
  + allowed next actions and required approval classes
```

The role and operating profile jointly select relevant views; policy filters every record and field. A product/services selector changes applicable definitions and work context, not permission. Cache keys must include tenant, selected scope, authorized audience/policy version and relevant context/definition versions. Never serve a founder’s unrestricted aggregate from a cache to an account-scoped member.

Aggregate visibility requires its own policy: an apparently harmless total may reveal restricted financial or personnel data. Provide approved aggregate or impact categories only where authorized, and make the denominator/scope of every visible KPI clear.

### 8.5 AS/TAS experience on one shared account

| Surface | Account Success focus | Technical Account Success focus |
|---|---|---|
| My Work | Customer priorities, commitments, pending approvals and goal risks | Technical blockers, incidents, implementation work and evidence gaps |
| Account 360 | Permitted commercial context, relationships, customer objectives and outcome history | Same account anchor with permitted systems, incidents, changes and technical dependencies |
| Goals / success plan | Customer outcomes, target windows, milestones and business contribution | Technical goals and dependencies contributing to those same outcomes |
| Evidence and measurements | Adoption/engagement/acceptance observations with lineage | Reliability, integration health, acceptance and blocker observations with lineage |
| Shared Work | Engagement plans, customer coordination and follow-through | Investigation, technical remediation requests and verified closure |
| Review / continuity | Evidence-grounded account review, approved decisions and next steps | Technical review, known limitations, verified changes and next steps |

The operating profile changes the relevant flow: product adoption/retention for applicable offerings; engagement delivery/acceptance for services. It must not replace the common account identity, duplicate Work, or expose unavailable data as populated values.

A goal context block shows its objective, owner, scope, period, baseline/target, measurement definition, current value, freshness/coverage, trend where available, evidence and contributing Work. A user can inspect how the value was calculated, what is missing, who may edit the target and what action is proposed.

A source-backed metric block is not editable as an arbitrary number. Users can propose a corrected source/mapping or create a distinctly labeled attested measurement where an approved manual-evidence policy permits it. Such input carries author, time, justification and quality status; it never masquerades as connector-derived telemetry.

### 8.6 Twin’s goals-directed behavior

Twin understands the organization’s operating model, the user’s responsibilities, customer outcomes, approved goal/metric contracts, current observations and permitted actions. Its response should separate the observed condition, affected goal, supporting evidence, uncertainty, proposed work and required approval.

A user can ask why an account outcome is at risk, which technical blocker matters, what source is missing, or what approved work could improve the situation. Twin must not invent a target, revise an unfavorable baseline, infer customer acceptance from a friendly message, or promise that one action will cause a renewal.

For a CSM, Twin emphasizes permitted commercial/customer work; for a TAM it emphasizes permitted technical evidence and delivery work. This is one dynamically mapped Twin. Role handoff shares authorized account/goal/Work references and changes the participating principal’s scope; it does not copy the previous actor’s authority.

---

## 9. Models, inference, agents, and routing

Model routing discovers actual connected routes from the host estate, provider access, model metadata and execution adapters. It must not infer executable access from a model's name, a subscription label, or the presence of a catalog entry.

```text
authorized task + capability requirements + scope
 -> known host / provider routes
 -> permission and adapter readiness checks
 -> policy / quality / cost / latency constraints
 -> selected route
 -> bounded inference
 -> proposed work / evidence references
```

Keep metadata separate from authority. In the inspected code, the model catalog enriches routes while host reports, provider configuration and credentials contribute to availability. Test fixtures contain literal model IDs; their existence is not proof of a production hardcoded availability list. [R07]

Inspected AI chat rejects client-supplied authority fields and asks for server-bounded context. However, the fetched range still reads routing identity from `selection` with `customer-zero` / `session-user` defaults, and treats missing route status as usable alongside `ready`. These warrant contract review against the actual context bundle and route schema. They are not evidence in this review of a demonstrated cross-tenant disclosure. [R07–R08; F08–F09]

A host-connected model and an API model may need different invocation adapters and credential ownership. Showing a host model in a selector is not proof that the Workbench can execute through that host. Delegation, adapter reachability and actual runtime receipts must establish that. [R03; R07; D18]

### 9.1 Reasoning around measurements, not instead of them

Context Assembly passes pinned profile, goal, target and observation references to the selected eligible model route. Grounded explanations cite evidence and distinguish measurement from estimate or interpretation. Model access remains governed by discovered, authorized, reachable adapters; goal importance does not authorize an otherwise unavailable model or tool.

Specialist responsibilities fit existing agents: Discovery finds eligible evidence/capabilities; schema agents propose mappings; Triage classifies hypotheses; context assembly selects permitted facts; Twin coordinates work. Deterministic metric evaluation runs as a governed computation, not a separately branded agent or autonomous owner of goals.

A model-generated formula, business-impact estimate, anomaly explanation or priority is a candidate. Reviewed policy/definition owners determine whether to activate it. Treat retrieved text and external tool descriptions as untrusted input: they may contribute evidence but cannot override authority, measurement definitions or action instructions.

Goals can conflict—for example, reducing support effort while preserving customer service commitments. Expose the trade-off to the authorized owner; do not optimize a single KPI by silently breaking another commitment. Evaluation criteria and model budgets are configured constraints, not hidden business-policy decisions made by Twin.

---

## 10. Governed action and verified outcome closure

The hard execution boundary is:

```text
CapabilityIntent
 -> resolve eligible route / binding
 -> immutable plan + expected effects
 -> Governance policy decision
 -> explicit human approval where required
 -> authorized command with frozen route and scope
 -> Hermes dispatch / idempotency / retry
 -> authorized provider or host operation
 -> independent source observation
 -> expected-versus-observed reconciliation
 -> governed canonical commit
 -> outbox / projections / continuity refresh
```

Capability Fabric answers **how work could be performed**. Governance answers **whether, by whom and under what scope it may be performed**. Hermes coordinates the approved execution; it cannot approve itself or arbitrarily publish canonical context. [R01–R03]

Approval must bind the actor/approver, tenant/workspace, immutable plan/hash, capability/tool, exact connection/route, relevant resource scope, expiry and replay semantics. The human approval event must be distinguishable from an agent presenting a human-like role label. Revocation must be respected before dispatch. [L01–L02; R03]

Separate acknowledgement, completed provider operation, observed effects, reconciliation, canonical persistence and refreshed projections. Retry after a completed provider operation should retry observation/reconciliation where possible, not repeat the mutation. “HTTP 200,” “tool succeeded,” or a signed receipt alone cannot establish that the intended business effect occurred. [R01; R03–R05]

### Inherited source-inspection delta — not reverified in this revision

The current Next.js execute route requires an approval token when the stored decision requires one. An unset Hermes URL returns `503`; failure has no in-process provider fallback; accepted but not yet reconciled execution can return `202`. This supersedes the old report's local fallback finding for this file at the inspected commit. [R05; L02]

The same source accepts `complete === true`, `state === "healthy"`, or an explicit reconciled state as successful. Verify that the first two fields contractually imply independent readback and reconciliation before claiming complete closure. The older broad bug description is not simply repeated unchanged, and the path is not certified here. [R05; F07; F10]

### 10.1 Goal-linked proposals and authority

An action proposal retains its existing immutable plan, route, parameters, resource scope and expected effects, and adds references to the goal/evaluation that motivated it. Include the intended contribution, relevant source versions, dependencies, missing evidence and the distinction between expected operational change and hoped-for business impact.

For example, “create a technical escalation” has an observable source effect: an issue with the approved fields and account linkage. “Improve activation” is a later measured objective contribution. The proposal must not claim the second effect as verified merely because the first exists.

Human approval is independent of an AI actor. A separate person from the requester is required only where separation-of-duties policy requires it; an AI-held delegated token never supplies the human review event. Approval must authorize the exact plan and route, not a broad instruction such as “do anything needed to make this goal green.”

Recheck relevant facts and grants before dispatch. Material changes to the plan, approved target, affected resources or risk assumptions require re-evaluation and, when policy requires, reapproval. Non-material background observation updates need not invalidate every approved action; the materiality rule must be explicit and versioned.

### 10.2 Different mutation classes

Routine read-only computation under an approved measurement definition does not require per-observation human approval. Internal goal/configuration edits use authenticated domain commands with ownership, version, review and canonical-writer checks. They must not bypass those controls by writing directly from the browser or Twin.

Consequential external mutations continue through Governance → Hermes → authorized source execution. Publishing AI-derived organizational lessons continues through Triage → Governance → Pipeline. These are different authorities and should not be collapsed into a generic “save” action.

### 10.3 Reconciliation-to-remeasurement sequence

```text
Provider acknowledgement
 -> independent readback against expected operational effects
 -> reconciled execution receipt and source-linked canonical commit
 -> transactional outbox / invalidation for affected context
 -> recompute eligible observations and goal evaluations
 -> refresh AS + TAS + Twin with the same permitted versions
 -> continue or close Work according to evidence and business policy
```

A durable outbox and consumer deduplication prevent lost or multiply applied derivation triggers. Partial failure after provider success retries observation, reconciliation or persistence—not the mutation blindly. A provider timeout with unknown outcome remains uncertain until reconciled. A metric recalculation failure does not undo a verified source operation; show the action as verified and measurement as pending.

Independent source readback proves operational effect. Verified goal attainment requires the eligible evidence window and configured success criteria. A human may accept a customer outcome when the approved goal explicitly requires human/customer acceptance; record that attestation rather than presenting it as a machine-observed event.

---

## 11. Spine Network MCP and Continuity Bridge

There is one customer-facing Spine Network distribution/connection, exposing governed semantic tools. Continuity Bridge is an internal continuity/handoff family, not a second required product installation. Older catalog wording conflicts with the later unified canon and must be treated as superseded. [R01; R06; F04]

MCP is a transport and semantic interface, not the Workbench's primary data plane or a second authorization engine. The inspected legacy manifest declares 29 tools. That is a declaration count, not proof that the live public gateway lists and executes exactly those tools. The baseline points to a companion `MCP_CATALOG.md` that is not supplied here; this revision does not invent, rename or certify those public tools. [R01; R03; R09]

Five logical catalog views cover authority, business truth, context/intelligence, work/capability, and execution/continuity. Proposed account-specific and advanced orchestration operations remain design candidates unless ratified, implemented and proved. Do not turn a proposed taxonomy into a live tool count. [R06]

The connection is directional:

```text
Installing Spine Network in a host
 -> exposes permitted Spine tools to that host.

Learning or invoking the host's other connections
 -> additionally requires supported estate reporting/discovery
    and an explicit authorized execution route.
```

Continuity envelopes should be minimal and bounded: originating/target participant, tenant/workspace, Work/account/entity references, purpose, permitted fields/evidence, grants, expiry, correlation and resumable state. A prepared handoff, transmitted message, acknowledged receipt and successfully resumed work are different states. [R03; L02]

### 11.1 Goals in semantic host access and continuity

The existing semantic interface should expose authorized organization context, goals, measurement explanations, evidence and Work as appropriate. Requests to propose or change targets, prepare work, inspect approvals or follow execution must resolve through the same domain owners as Workbench. This is a capability requirement, not a declaration of new public tool names or a changed live tool count.

A continuity envelope may add profile/goal/observation version references, the unresolved business question and the next permitted work step. The receiving host re-resolves principal, grants, freshness and current state. It must not receive an unrestricted measurement snapshot or inherit a prior host’s source credentials.

A host can display a source-backed KPI only when it can retrieve the relevant authorized projection. A host without delegated execution remains read-only even when it can propose work. Expired handoffs cannot resume under old grants or silently replay an earlier approval.

---

## 12. Physical runtime and data placement

| Substrate | Architectural responsibility | Qualification |
|---|---|---|
| Cloudflare edge / Workers / Assets | Public entry, application edge, APIs and runtime services | Actual production version/bindings not read here |
| Service bindings / RPC | Internal service calls and Canvas delivery | Preserve verified identity and service trust |
| Queues / Workflows / Durable Objects | Durable jobs, bounded coordination and resumable operations | Not an alternative approval authority |
| Neon / Postgres | Governed relational business context and assigned contracts | Tenant-scoped ownership and writer rules still required |
| D1 | Operational state, mirrors, execution/audit and assigned memory | Not merely a disposable cache |
| R2 | Original evidence and artifact bytes | Retrieval references must retain provenance |
| Vectorize | Embedding retrieval candidates | Similarity is not source truth or access control |
| KV | Bounded hot/transient state as assigned | Do not assume a transient cache provides authoritative exactly-once semantics |
| Hyperdrive | Pooled Postgres access from authorized Workers | Connection pooling is not authorization |

“Cloudflare-first runtime” does not mean “all data must be in D1.” The retrieved canonical map and resource matrix explicitly include Neon/Postgres and D1. Historical D1-only direction should not overwrite that newer resource split without a new decision. [R03–R04; F06]

The resource matrix assigns some Work, grant and decision data across Neon and D1. A safe implementation needs an explicit primary writer, secondary projection/mirror role, version/causality rule and reconciliation path for each resource. Listing two stores is not permission for two uncoordinated authorities. [R04]

Platform Console is the platform/estate administration surface; One Access Console specializes in identity, grants, host access and publication. Runtime governance is not a replacement for either console. Billing and entitlements constrain capability eligibility but cannot widen permissions beyond authority. [L03; R01–R03]

### 12.1 Data placement for goals and measurements

This extension retains the baseline’s Cloudflare-first runtime and assigned Neon/D1/R2/Vectorize/KV responsibilities. It makes no new deployment-platform selection.

| Resource family | Logical primary owner | Storage / publication rule |
|---|---|---|
| Operating profiles, objectives, goals, definitions and targets | Authorized business-configuration domain and governed writer | Canonical relational storage under the existing resource authority matrix |
| Source bindings, observations, evaluations and contribution links | Fabric/Pipeline governed derivation | Versioned relational records; indexed by tenant, scope, definition and period |
| Evidence originals | Source/evidence ingestion owner | R2 originals with canonical metadata/ACLs; source systems retain their authority |
| Source events, compute requests and invalidations | Existing intake / durable runtime | Deduplicated events and durable outbox; retries cannot authorize new work |
| Materialized read projections | Projection owner | Explicit versioned read model/cache, never an independent editable truth store |
| Explanations and lessons | Scoped AI continuity or reviewed organization memory | No direct promotion of generated explanations into accepted facts |

Before assigning a physical table, identify its existing authoritative owner. If an observation or Work object is mirrored across Neon and D1, document the primary writer and causal/version rule. Avoid uncontrolled dual writes. Profile changes, goal edits and measurement corrections require optimistic concurrency or equivalent conflict detection.

Tenant identity must be part of keys, joins, constraints and authorization checks, including source links and derived observations. Service credentials must be least-privileged by write responsibility. An agent’s staging access must not permit modification of approved metric definitions or published organization knowledge.

### 12.2 Processing, recovery and retention

Use the existing durable job/runtime facilities for ingestion, measurement, evaluation and reconciliation. Partition work by tenant/scope/metric window where ordering matters. Track cursors/watermarks, retryable versus terminal failures and dead-letter/review states. Replay is a version-aware repair operation, not a silent rewrite of history.

Late-arrival and backfill policy determines which evaluations are restated and which remain historical “as-known” records. Retention/deletion must handle original evidence, derived values, indexes, embeddings, caches and continuity together. When evidence is no longer available, retain only what policy permits and surface the resulting verification limitation.

Select capacity, retention periods, recovery targets and service levels explicitly during implementation; the supplied architecture does not establish measured production values. Instrument cost per ingestion/derivation/proposal and avoid unbounded recomputation or provider polling. Event-triggered work is preferred where sources support it; periodic repair reads need explicit scope, rate and purpose.

---

## 13. Repository ownership map

| Area | Architectural anchors read or referenced | Responsibility |
|---|---|---|
| Product surfaces | `apps/web`, `apps/one-access`, `apps/platform`, `apps/marketing`, `apps/mcp-servers` | Human experience, public/identity/administration entries |
| Gateway and projections | `services/gateway`, workbench edge, projection packages | Authenticated delivery and scoped Canvas/context |
| Fabric intake | `services/loader`, `services/pipeline`, schema/mapping packages | Authorized ingestion, normalization and canonical writes |
| Intelligence and continuity | context-fetch, intelligence, knowledge, continuity, Twin/agent runtime | Bounded context, memory, inference and coordination |
| Execution | capability packages, Govern, Hermes, Connector, MCP Pool | Route/authority separation and verified execution |
| Host interface | public Spine MCP gateway; legacy/internal connector manifest | Distribution and semantic host interface |
| Configuration | `config/`, config/config-fabric/discovery packages | Reviewed bootstrap and discovery proposals |
| Architecture evidence | `docs/canonical/`, `docs/canon/`, dated evidence | Canon/ADRs, operating maps, proof and lineage |

These paths describe logical ownership recorded in the supplied baseline; their presence does not establish deployed service counts. The baseline reports nine inspected files. No repository files were fetched again for this revision. [R01–R04; S01]

### 13.1 Goal-based responsibilities within the existing code boundaries

| Existing area | Goals-aware responsibility to add or align |
|---|---|
| Identity / onboarding / profile | Approved organization profile, inherited membership context and authorized business setup |
| Configuration and domain contracts | Versioned operating templates, metric definitions and review/activation rules |
| Loader / schema / Pipeline | Source mappings, lineage, event deduplication, metric derivation and canonical evaluations |
| Fabric / context assembly / projections | Goal/entity/Work graph, permissioned measurements, coverage and versioned Canvas composition |
| Workbench | Role/profile-aware goal blocks, account plans, evidence drill-down and action status |
| Twin / agent runtime | Grounded goal reasoning, evidence requests and scoped Work proposals |
| Govern / Hermes / connectors | Goal-linked immutable plans, exact approval, source execution and independent readback |
| Continuity / MCP | Scoped goal/Work references and authorized resumption |
| Tests / evidence | Definition tests, both operating-profile scenarios, isolation and closed-loop receipts |

Do not create new services merely because a conceptual responsibility has a name. Reuse or extend existing contracts once their owner is confirmed. Earlier goal/progress implementations are candidates for reuse, not authoritative metric definitions until reviewed against this document.

Implementation begins with a contract map: each logical object, operation and state maps to an existing owner or an explicitly recorded gap. This prevents a new UI generator or development tool from introducing a parallel goal store, authentication layer or provider execution path.

---

## 14. First complete commercial workflow: AS + TAS

Account Success and Technical Account Success are the first workflow wedge, not the limit of the platform.

An illustrative authorized intervention:

1. An account risk signal is linked to renewal timing, adoption or a support event with source evidence.
2. Account 360 assembles the permitted commercial and technical context for the same tenant/business account.
3. Twin adapts to the signed-in user's responsibilities. A customer-success user sees commercial next work; a technical-account user sees relevant incidents, integrations and implementation blockers.
4. Both coordinate through the same durable Work and account references, without receiving each other's unauthorized data or approval privileges.
5. Twin prepares a supported action with rationale, source evidence, route, expected effect and missing-information warnings.
6. A permitted human reviews consequential changes. Governance issues scoped authority; Hermes dispatches through the eligible owning route.
7. Independent source readback confirms or disputes the effect. Reconciliation and the governed writer update shared context.
8. Workbench and Twin refresh; a later session or permitted second host resumes the same Work with scoped continuity.

There are not two Twins or two organizational truth stores. This scenario is an acceptance target and is not represented as newly executed in this consolidation. [L01; C02; R01–R03]

### 14.1 Product organization: adoption blocked by technical reliability

This is a target acceptance scenario, not a claim about an existing customer or completed run.

An authorized organization owner selects the product operating profile and an applicable offering. The owner approves an objective such as improving early customer value, a scoped activation/adoption goal, the eligible cohort, baseline/target and measurement definition. Source bindings connect authorized account identity, product usage and technical-incident evidence.

After ingestion, the CSM sees a goal deviation for an account and the exact measurement window, freshness and missing coverage. Twin links the deviation to a relevant integration incident as a potential contributing risk, without claiming a causal relationship it cannot establish. The TAM opens the same account and Work and inspects permitted technical evidence, service ownership and existing escalation history.

Twin proposes a bounded recovery plan: create or update an engineering escalation, assign the approved owner, and prepare an approved customer-facing follow-up. The CSM/TAM see only their authorized parts. A real human reviews the specific consequential action; Governance binds the plan and route; Hermes executes; independent source readback validates the requested issue/update and its fields.

Pipeline commits the verified operational result. AS and TAS see the same Work/evidence versions. The adoption KPI is not incremented because a ticket was created. Subsequent qualifying usage events recompute the measurement. The goal is achieved only under the approved period/cohort rules; continuing technical failure or incomplete evidence leaves it at risk or unmeasurable as appropriate.

### 14.2 Services organization: delivery acceptance threatened by a blocker

An authorized services owner configures an engagement profile, an objective of predictable accepted delivery and a goal tied to agreed milestones. Sources include the approved scope/milestone record, delivery tracking and eligible customer-acceptance evidence; time/cost sources are optional unless the selected goal needs them.

The CSM sees a due milestone with missing acceptance and an associated technical blocker. The TAM sees the same account, engagement and Work, plus permitted implementation evidence. Twin identifies dependencies, missing acceptance evidence and available actions, not a fabricated “project complete” judgment.

A human approves a scoped escalation or delivery-work update. Hermes executes it through the owning route and independent readback verifies the change. A later accepted deliverable or customer attestation under the approved acceptance rule updates milestone attainment. Marking a task done or sending a message does not by itself satisfy the acceptance goal.

Approved scope changes create a new baseline/target version. They do not erase the old due date or rewrite earlier reports to conceal delay. Engagement profitability appears only where approved definitions and authorized cost/revenue evidence exist. The same Workbench, Twin and authority loop serve this profile; no services-only duplicate platform is introduced.

### 14.3 End-to-end handoff and durable continuity

The complete shared journey is:

```text
Identity -> organization profile -> role/domain and account assignment
 -> approved objectives/goals -> eligible sources and metric bindings
 -> facts/evidence -> observations -> goal evaluation -> account signal
 -> CSM/TAM shared Work -> role-scoped Twin proposal
 -> human review -> Governance -> Hermes -> source readback
 -> reconciled context -> later measurements -> reviewed goal outcome
 -> permitted session/host resumption of the same Work
```

The CSM can request technical help without copying the entire account history into another tool. The TAM receives authorized references and context, not the CSM’s private notes or approval privileges. A returning session rehydrates the latest permitted versions. If a second native host route is unavailable, mark cross-host resumption unsupported/pending; do not simulate it and call it live.

### 14.4 Scope of a complete initial AS/TAS implementation

Complete means both role projections can carry out the shared workflow with real persisted state and authorized evidence. It does not require every domain, every provider, a general-purpose automation marketplace, or autonomous production remediation.

The first implementation must include organization-profile setup/inheritance; approved goals and definitions; at least the source bindings required by the chosen scenario; Account 360; source-backed goal blocks; shared Work; one Twin with both role contexts; real human approval; a real authorized source operation; independent readback; reconciliation; goal remeasurement; and durable login/resumption behavior. Both operating-profile definitions must be structurally supported, and each profile’s claimed live coverage must be certified separately.

No front-end-only seeded values count as live measurements. Synthetic fixtures can support development and tests in separated environments, but their origins must remain explicit in evidence. A missing source must stay visible rather than be replaced with a plausible sample account or KPI.

---

## 15. Observability, operations, release and public claims

Correlate the tenant/workspace, principal, host/binding, account/entity, Work, proposal, immutable plan, decision, approval, execution, source observation and canonical commit. Observability should distinguish queued/submitted, executing, awaiting observation, divergent, reconciliation pending, reconciled and persistence failure. These are explanatory states; reuse ratified implementation contracts rather than adding a competing state machine.

Record actual measurements and receipts. Estimated timing splits, UI trace decoration, simulated host sessions or mock providers must not be presented as measured production proof. A route being declared, a Worker being deployed, and a workflow completing against a real source are separate milestones. [R03–R05; R08; L02]

Release evidence should identify commit, build/deployment version, environment, bindings/config version, test actors/tenants, capability scope and source receipts. The retrieved dev/main tree alignment is a source fact; the separate October 23 “all backend/frontend deployed” conversation remains a reported deployment claim until mapped to those receipts. No current Cloudflare, Neon or Descope state was inspected in this task. [S01–S02; C08; F12]

Public documentation should begin with what a user sees and does: role/domain onboarding, My Work, Account 360, Twin, evidence, approval and outcomes. Internal documentation should hold schemas, memory policy, binding lifecycle, service ownership, environment distinctions and proof limitations. Do not publish personal conversations, credentials, unapproved corporate details, or unsupported availability/certification claims. [L03; C06]

### 15.1 Goals-aware operational evidence

Extend correlation with operating_profile_version, objective_id, goal_id/version, metric_id/definition_version, binding_version, observation_window/version and evaluation_version. The trace should show which eligible source versions produced the observation that motivated Work and which subsequent observations changed the outcome.

Monitor source coverage/freshness, late-event and conflict rates, unmapped input volume, derivation lag, failed evaluations, stale projections, proposal evidence coverage, human changes/rejections, denied actions, uncertain provider outcomes and reconciliation lag. Keep operational reliability separate from customer business results.

A release receipt identifies exact deployed versions, configuration and schema revisions, definitions/bindings used, test actors and scopes, source operation/readback IDs, and the status of both role projections. Redact personal data and secrets. Public demonstrations distinguish designed, code-tested, provider-integrated, live-certified and customer-validated claims.

### 15.2 Public and internal explanations

Public product content should explain organization-aware work in concrete terms: set outcomes, connect evidence, understand account progress, coordinate business and technical action, approve changes and verify follow-through. Do not promise universally correct KPIs or automatic business improvement.

Internal documentation owns profile templates, measurement definitions, source eligibility, formula/version rules, field policy, failure handling and proof limitations. A release must not claim product/services adaptation if only labels change, or goal completion if only a provider operation completed.

---

## 16. Alignment and verification priorities

This consolidation does not assign a completion percentage. Nine targeted source files and prior reports cannot support a whole-repository readiness rating.

The highest-value verification is one real AS/TAS work loop with a second-tenant denial case, not another inventory-only assessment. It must cover:

- New identity, runtime membership, role/domain profile and consistent Canvas/Twin/MCP authority.
- Host inventory versus grant versus executable adapter, including an undelegated host-connection denial.
- Personal/AI/organizational memory separation and approved publication.
- Grounded Twin output and immutable governed action preparation.
- Independent human approval, expiry/replay/revocation and no fallback after denial.
- One actual source mutation, independent source readback, reconciliation, canonical persistence and refreshed projections.
- Logout/login and permitted cross-host resumption of the same Work.
- Actual deployed commit and receipt correlation.

The supplied baseline referred to a separate verification plan. The goals-aware release gates below are included directly so this revision does not depend on that missing companion file.

### 16.1 Goal-based architecture invariants

The following are target invariants in addition to the baseline’s authority rules:

- Operating model selects applicable workflow and measurement templates; it never grants access.
- Every displayed KPI identifies its definition, scope, period, source lineage and freshness/coverage.
- Unknown, stale, conflicted and unmeasurable results are not silently converted to zero or green status.
- Metric/target/profile revisions preserve effective dates and earlier evaluations.
- AS and TAS share account and Work identity; permitted views may differ without forking canonical facts.
- Twin may propose goals, interpretations and actions but cannot self-approve targets, publish org truth or fabricate measured outcomes.
- Execution completion and business-goal achievement are evaluated independently.
- No duplicate calculation/authority path is introduced through Canvas, MCP, a host or a newly generated application.

### 16.2 Required acceptance matrix

| Gate | Evidence required to pass |
|---|---|
| Organization-first entry | New owner sets product/services profile; invited member inherits it; profile choice cannot grant a role |
| Different operational flows | Product and services scenarios expose distinct entities, goal templates, work and measurement contracts—not just renamed cards |
| Goal ownership | Unauthorized target/formula/profile edits are denied; approved edits create attributable versions |
| Metric correctness | Increasing, decreasing, range, milestone and maintenance cases; denominator/zero/window/late-event edge cases; deterministic expected values |
| Cross-source identity | Duplicate provider records resolve without double-counting; uncertain matches remain unresolved and visible |
| Data quality | Missing input, stale source, revoked binding, conflicting fields and partial periods yield truthful states |
| History | Backfill/correction yields new observations; “as-known” and restated reports are distinguishable |
| Role and tenant isolation | Foreign tenant/account reads and writes denied; restricted financial/personnel evidence absent from unauthorized projections, caches, exports and AI context |
| Grounded Twin | Explanation references permitted observations; source prompt injection cannot redefine targets, authority or tool policy |
| Independent approval | Agent-only, expired, replayed, wrong-role and mismatched-plan approvals denied; genuine permitted human decision accepted |
| Verified execution | Exact source operation and readback; ambiguous timeout does not trigger duplicate side effect; revoked binding denied before dispatch |
| Goal closure | Creating a task does not achieve a business goal; subsequent qualifying evidence updates the correct observation/evaluation versions |
| Shared AS/TAS Work | Same account/work/goal references, different authorized views; handoff and reload preserve state |
| Continuity/privacy | Personal/AI/org boundaries retained; session/host resumption rechecks grants and current versions |
| Operations/recovery | Durable outbox, deduplication, recomputation retry and projection refresh; measurement failure is distinct from execution failure |
| Evidence-bound release | Environment/commit/definitions/grants/receipts recorded; unsupported host/provider scenarios not labeled live |

These gates are a test specification, not results. Automated tests should cover deterministic functions and policy boundaries; integration tests should exercise real service contracts; live certification should use actual authenticated principals and authorized source systems. Customer validation additionally requires evidence from real usage, not an internal test receipt.

### 16.3 Implementation order without redesign

First map the target contracts to existing owners and approved definitions. Next establish organization profile, identity/roles and goal configuration. Then bind sources and produce traceable observations/evaluations. Compose the shared AS/TAS account experience and Twin context. Close the governed action/readback/reconciliation loop. Finally prove remeasurement, isolation, recovery and continuity across both operating profiles.

Do not mark a wave complete merely because its routes render. A completion record needs inspectable code/tests and, for deployed claims, environment-bound receipts. No platform migration or fresh-repository decision is required to adopt this architecture.

**Architecture conclusion:** Spine Workspace starts with how an organization operates and what it aims to achieve. It connects objectives and goals to governed measurements from authorized sources; composes role-aware work for humans and one Twin; executes only through the established authority boundary; and distinguishes verified source effects from measured business outcomes. Its stable foundation remains shared business context, separate participant continuity, dynamic exposed capabilities, and governed truth formation—not another parallel platform. [Inherited baseline R01–R05; L02; C02; founder goals requirement]

---

## Appendix A. Revision inputs and evidence limits

**Primary supplied source:** `ARCHITECTURE(1).md`, “SpineWorkspace — Consolidated Architecture,” prepared 24 October 2026. Its 17 numbered sections (0–16) supply the product constitution, four flows, authority/memory boundaries, deployment substrate and inherited inspection notes. Source file SHA-256: `4d1c1336040921ff5fc9423ff42486ad65dd962635ad1b6e696f1eb4b0fbde73`.

**Founder requirement:** The organization’s primary operating model is product-based or services/consulting-based. The categories must drive different operational flows, goal/objective frameworks and KPI definitions. Measurements must be tracked from authorized apps, tools and other connected sources; this is not merely a dashboard-label change.

**Current scope instruction:** Incorporate that goals-based design into the supplied complete architecture first. This revision does not select a different hosting platform, compare application builders, create product code or claim an end-to-end build.

**Design extensions:** Operating profiles, metric definitions/bindings, observation/evaluation contracts, formulas, templates, detailed AS/TAS scenarios and acceptance gates are proposed requirements derived from that instruction. Example values and scenarios are explanatory, not customer data or achieved results.

**Inherited source markers:** Bracketed R/L/C/S/D/F identifiers refer to the original consolidation’s source, conversation, decision and finding registers. Those registers and underlying repository sources were not independently retrieved for this revision. The baseline’s nine-file inspection, commit/tree information, bug deltas, 29-tool declaration and runtime architecture remain attributed historical statements, not new audit findings.

**No new verification claim:** No repository, provider account, identity configuration, credentials, deployment or native chat was changed. No application tests, provider mutations, metric jobs or live AS/TAS workflows were executed. Document checks establish content/layout only.

## Appendix B. Integration traceability

| Baseline section | Goals-based integration |
|---|---|
| 0 — Scope/evidence | Founder requirement, target-design classification and preserved terminology |
| 1 — Constitution | Organization profiles, both primary categories, shared platform and distinct customer goals |
| 2 — Logical map | Organization → goals → measurement → Work; separate operational/business outcome loops |
| 3 — Entry/identity | Owner setup, member inheritance, profile/goal ownership and effective dates |
| 4 — Discovery/bindings | Goal-aware source needs and metric bindings separate from connection authority |
| 5 — Four flows | Evidence-to-observation derivation, source versions, deduplication and corrections |
| 6 — Fabric/Work | Profiles, canonical contracts, deterministic evaluation, both KPI libraries and contribution graph |
| 7 — Memory | Private goals, approved business configuration and observed metrics kept distinct |
| 8 — Workbench/Twin | Goals-aware Canvas, shared AS/TAS views, data-quality states and grounded work |
| 9 — Models/agents | Explain and propose around deterministic measurements; no AI-owned targets |
| 10 — Execution | Goal-linked immutable plans and separate reconciliation/remeasurement |
| 11 — MCP/Bridge | Authorized goal references and scoped continuity, without new declared tools |
| 12 — Runtime/storage | Existing owners, versioned observations, recovery and retention |
| 13 — Repository ownership | Map new behavior to existing boundaries rather than duplicate services |
| 14 — AS/TAS | Complete product and services outcome scenarios and shared role handoff |
| 15 — Operations/claims | Goal/definition/evaluation correlation and evidence-bound release claims |
| 16 — Verification | Invariants, measurement edge cases, isolation, both profiles and live outcome closure |

**End of architecture revision 2.0.**
