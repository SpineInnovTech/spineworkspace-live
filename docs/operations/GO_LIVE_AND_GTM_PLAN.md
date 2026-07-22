# Go-Live and GTM Plan

Status: EXECUTION PLAN — gated, not yet authorized for external launch  
Owners: Founder (commercial go/no-go) · Platform (technical release) · Product Marketing (narrative)  
Last verified: 2026-07-22  
Precedence: [Platform Lock v1.0](../architecture/PLATFORM_LOCK_v1.0.md) and the
[Architecture Lock](../architecture/ARCHITECTURE_LOCK.md) govern product and
runtime behavior. The [Commercial OS](../commercial/README.md) governs
positioning, pricing, and launch claims.

---

## 1. Decision and purpose

This is the single operating plan for taking IntegrateWise from a source-ready
platform to a controlled technical release, design-partner proof, and then a
public narrative launch. It deliberately separates those moments:

1. **Controlled technical availability** makes the supported SDK contracts and
   governed services available only after their release gates pass.
2. **Commercial proof** runs the founder-led, 30-day proof-of-value motion with
   the Customer Success wedge on a customer's real stack.
3. **Public T1 launch** is the category launch for the _Workspace for Human and
   AI Collaborative Work_. It happens only after the proof gate, not because a
   date arrived.

Nothing in this plan changes the product contract: the Spine remains the
source of truth; the Twin prepares and proposes but never acts without approval;
and governance is a hard gate. External copy must use the terminology and
claims rules in the Commercial OS.

## 2. Release scope

### Supported public contracts

| Surface                         | Consumer promise                                                                           | Boundary                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `@integratewise/sdk`            | Typed Gateway client for discovery, preparation, approval, and audit-aware action flows    | It does not expose direct provider execution. A caller resolves, prepares, and presents an approval before an action can run. |
| `@integratewise/spine-schema`   | Shared TypeScript contracts for canonical Spine entities and workbench projections         | It is a schema contract, not a direct database client.                                                                        |
| Gateway Platform catalogue      | Read-only discovery at `/api/v1/platform/*` for packages, services, endpoints, and OpenAPI | It exposes Gateway contracts only; Worker bindings, service addresses, provider credentials, and tenant data stay private.    |
| Gateway and core Worker profile | Governed platform entry point and the supporting runtime path                              | Workers are deployed test first, production second, with Gateway last.                                                        |

Services, connectors, worker internals, and implementation packages remain
private. Frontends use the SDK and the Gateway; they do not import service code
or acquire direct access to a provider.

### Explicitly out of scope

- A public claim that the whole product is generally available before the T1
  launch gate passes.
- Publishing an unverified package version, deploying with configuration
  warnings, or overriding isolated-environment safeguards.
- Adding product concepts or user-facing architecture labels outside the frozen
  product grammar.
- Paid acquisition, formal partner programs, or regional expansion before their
  Commercial OS gates open.

## 3. Current readiness record

The following is a dated evidence record, not a claim of launch readiness.

| Area                  | Evidence as of 2026-07-22                                                                                                                             | State     | Required next result                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source baseline       | Public SDK/schema preparation is on `main` at `e0a4e3e0`; the worktree was clean when recorded.                                                       | Green     | Tag the exact release commit once versions are approved.                                                                                                                    |
| Package quality       | `pnpm release:packages:check` passed: both public packages typecheck, build, test where applicable, and produce inspected tarballs.                   | Green     | Repeat on the release commit.                                                                                                                                               |
| Static release shape  | `pnpm release:check -- --environment test` and `prod` passed.                                                                                         | Green     | Repeat before each release.                                                                                                                                                 |
| npm registry          | The active environment is not authenticated to the `@integratewise` npm scope. No package was published.                                              | Blocked   | Authenticate to the correct organization, verify package ownership and new versions, then run the guarded publish workflow.                                                 |
| Cloudflare validation | Core test dry-run found seven Wrangler warning sets; the matching prod dry-run found eight. Neither dry run published a Worker.                       | Blocked   | Correct every warning; a warning-free dry-run is mandatory.                                                                                                                 |
| Test isolation        | Core test bindings still share production D1, KV, Queue, Vectorize, and Secrets Store resources; some test service bindings also target legacy names. | Blocked   | Provision/use isolated test D1, KV, Queue, R2, Vectorize, Durable Object, secret, and service-binding targets; apply migrations and verify no test/prod resource is shared. |
| Remote rollout        | No new test or production release is authorized by this plan.                                                                                         | Pending   | Complete the technical go/no-go gates below.                                                                                                                                |
| Public launch proof   | Customer activation, design-partner outcomes, security packet, demo readiness, website, and marketplace status are not yet recorded as complete here. | Not ready | Meet and evidence every T1 launch gate in §7.                                                                                                                               |

**Decision now:** technical rollout is **No-Go** until npm authentication,
warning-free configuration, and strict test/production isolation are evidenced.
Public T1 launch is **No-Go** until its commercial proof gate is complete.

## 4. Technical go-live gates

Every item below needs an owner, a dated evidence link, and a recorded result in
the release issue or change record. A failure keeps the release at its current
stage; it is not bypassed with a blanket override.

| Gate                        | Accountable function      | Exit evidence                                                                                                                                                            |
| --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Release scope frozen        | Founder + Platform        | Exact commit, package versions, supported endpoints, and customer-facing change summary approved.                                                                        |
| Build and package integrity | Platform                  | `pnpm release:packages:check` passes on the exact commit; tarballs contain no secrets, environment files, or implementation-only dependencies.                           |
| Registry authorization      | Release owner             | `@integratewise` organization access verified; each package version is new; provenance/access policy is confirmed before publish.                                        |
| Environment separation      | Platform                  | A binding inventory proves test and prod use different D1, KV, Queue, R2, Durable Object, secret, and service-binding targets. Test migrations are applied only to test. |
| Configuration correctness   | Platform                  | `pnpm release:check` passes for test and prod and Cloudflare dry-runs complete with **zero** warnings.                                                                   |
| Test deployment             | Platform                  | Core profile deployed in the locked order to test, with Gateway last; health, route, connector, queue, storage, and service-binding checks pass.                         |
| Governance proof            | Product + Platform        | An approved action completes with a receipt; an unapproved action fails closed; audit/provenance is visible.                                                             |
| Security and tenancy        | Platform + Security owner | Authentication, tenant boundaries, CORS/origin policy, secret rotation path, least-privilege bindings, and public security packet reviewed.                              |
| Operational readiness       | Platform                  | Dashboards, alerts, on-call contact, incident template, rollback procedure, and an immutable source archive/checksum are ready.                                          |
| Production authorization    | Founder                   | Test evidence reviewed, customer impact assessed, production approval explicitly recorded, and the production confirmation mechanism used.                               |

### Required release sequence

1. **Repair configuration before deployment.** Produce one environment-binding
   inventory per core Worker. Create or select the isolated test resources,
   migrate them, seed only synthetic test data, and update every test binding.
   Do not reuse production IDs or secrets to make a test dry-run pass.
2. **Establish a clean test candidate.** Run the package checks and both static
   release checks. Then run the core test dry-run until it has zero warnings.
3. **Publish the public package versions.** After registry authentication and
   package/version confirmation, publish only the two supported packages via the
   guarded package workflow. Record package names, exact versions, shasums, and
   release commit.
4. **Deploy and prove test.** Deploy the test core profile in canonical order:

   ```text
   pipeline → connector → mcp-connector → connector-sync → knowledge
   → continuity → intelligence → workflow → l2 → gateway
   ```

   Validate the Gateway and the full governed path with synthetic tenant data.

5. **Review before production.** Compare test configuration and behavior with
   production without copying test resources into production. Confirm rollback
   owner, known limitations, and customer communication path.
6. **Deploy production only under explicit approval.** Use the canonical `prod`
   environment and production confirmation. Deploy the same sequence with
   Gateway last, run post-deploy health checks, and record the deployed Worker
   versions and package versions.
7. **Observe and stabilize.** Keep the release owner on the operational cadence
   through the agreed stabilization period. Roll back a Worker version or issue
   a compatible package patch if a release gate regresses; never erase customer
   data to recover from a release.

The detailed commands and guardrails live in
[Package and Deployment](PACKAGE_AND_DEPLOYMENT.md). This plan owns the
decision gates; that runbook owns the mechanical release procedure.

## 5. Controlled availability and design-partner motion

The post-technical-release motion is founder-led, content-fed, and proof-gated:
sell directly into the Customer Success wedge of B2B SaaS companies, start with
HubSpot hydration, and run a 30-day proof-of-value on a customer's real stack.
Self-serve is an entry point, not a reason to skip activation and proof.

| Stage                         | Goal                                                                   | Entry condition                 | Exit evidence                                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| P0a — controlled availability | Safely serve the supported SDK/Gateway path and first design partners. | All technical gates in §4 pass. | Stable test/prod operation, support route tested, and each external user has an explicit enablement path.                                    |
| P0b — prove                   | Turn real customer work into verified value.                           | P0a stable.                     | 8 design partners live; 4 paying customers; activation pattern at or above 70%; one documented catch/account; repeatable demo → POV → close. |
| P1 — repeat                   | Demonstrate that the direct motion is repeatable.                      | P0 exit criteria met.           | 25 customers, stated conversion ratios held, two named case studies, and hiring gate evidence.                                               |
| P2 — compound                 | Expand from a proven direct motion.                                    | P1 exit criteria met.           | Cohort expansion evidence and partner-sourced pipeline meet the Commercial OS gates.                                                         |

### Founder operating cadence during P0

Use the Commercial OS allocation as the baseline: approximately 15 hours/week
on direct sales, 4 on founder-led content, 4 on design-partner/customer-success
cadence, and 2 on CRM/metric hygiene. Partnership work remains a seed motion and
is capped at 10% of founder GTM time until the direct motion is repeatable.

### Design-partner evidence packet

For every participant, capture permission and a before/after baseline before
the POV begins. The evidence packet contains:

- ICP fit, connected-system scope, champion, economic buyer, and success
  criteria.
- Baseline time/cost/risk of the selected CS workflow.
- A recorded governed-action demonstration: evidence → proposal → human
  approval → execution receipt.
- Activation and usage evidence, including the first completed outcome.
- Outcome measurement, customer quote approval, limitations, and the decision
  to convert, extend, or exit.

Only verified, attributed outcomes enter public copy or the claims register.

## 6. GTM execution plan

### Audience, offer, and narrative

| Element                | Operating choice                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Primary wedge          | Customer Success teams in B2B SaaS; HubSpot is the first hydration path.                                                   |
| Buying motion          | Founder-led discovery → qualified 30-day POV on the customer's real stack → proof → paid conversion → expansion.           |
| Category               | **Workspace for Human and AI Collaborative Work**.                                                                         |
| Core promise           | One shared workbench, a Twin that prepares the hard parts, and truth the organization owns.                                |
| Trust boundary         | The Twin prepares; the human approves. Every consequential action is governed and auditable.                               |
| Initial call to action | Qualify for a guided design-partner/POV engagement; do not promise autonomous execution or replace the customer's systems. |

Every externally used asset must name one failure (fragmentation, amnesia, or
anarchy), advance one pillar (One Workspace, A Twin on the Bench, or Truth You
Own), carry evidence within two sentences, and give one next step. Technical
terms are translated for the audience: customer-facing copy says "governed
actions across your connected tools," not internal runtime vocabulary.

### Channel plan

| Channel              | P0 action                                                                                                                                 | Gate / measure                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Founder-led sales    | Targeted discovery, demo, and 30-day POV with the CS wedge.                                                                               | Qualified pipeline, POV starts, POV win rate, paying conversion.          |
| Founder-led content  | Publish one substantive category or proof asset weekly; batch LinkedIn distribution.                                                      | Conversations and qualified demand, not impressions alone.                |
| Customer proof       | Turn successful POVs into approved, numbered case-study material.                                                                         | Two quotable design-partner outcomes before public T1 launch.             |
| Community/newsletter | Nurture the audience that has downgraded AI after trust failures.                                                                         | Subscriber quality, reply/conversation rate, and sourced opportunities.   |
| Marketplace          | Prepare listing materials and complete the HubSpot listing only when the experience and support path are ready.                           | Listing live is a T1 launch gate.                                         |
| Partners             | Warm a small number of MuleSoft/Salesforce architects, CS consultancies, and execution-stack relationships.                               | Seed only; no formal program before direct-motion proof and organic wins. |
| Events               | Select two or three precision events annually; use customer proof and booked conversations rather than booth traffic as success criteria. | Meetings, qualified POVs, and follow-up conversion.                       |
| Paid acquisition     | No spend in P0/P1.                                                                                                                        | Revisit only after compound-stage economics are evidenced.                |

### Asset and enablement backlog

Before an external technical announcement or customer campaign, the accountable
owner must complete and link the following assets:

- Release note and developer quickstart for the supported SDK contracts.
- Current demo environment and a backup recording that shows the governed path
  and the fail-closed refusal.
- Sales discovery, demo, security, and procurement enablement updated for the
  exact release scope.
- Website/landing page and marketplace listing copy reviewed against the
  Terminology Guide and claims register.
- Design-partner consent, proof template, customer success cadence, and support
  escalation route.
- Press/product-launch assets reserved for the later T1 gate: manifesto,
  launch post, product film, case study, pricing state, and press kit.

## 7. Public T1 launch gate and run of show

The public launch remains a **No-Go** until every condition below is marked
complete with evidence. It is the Commercial OS gate, reproduced here so the
technical and GTM teams make one decision.

- [ ] At least 4 paying customers with activation at or above 70%.
- [ ] At least 2 design partners with quotable, numbered outcomes.
- [ ] The self-serve Starter/Growth end-to-end flow is solid under launch
      traffic.
- [ ] Current demo environment and backup recording are ready.
- [ ] Public security packet is ready.
- [ ] Website and HubSpot marketplace listing are live.
- [ ] All public quantitative claims are in the claims register with a current
      verification date.
- [ ] The technical go-live gates in §4 remain green in production.

Once the gate passes, set a launch date and use this relative schedule:

| Window       | Deliverable                                                                                                                                    | Accountable function       |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| D−21 to D−14 | Lock proof, metrics instrumentation, launch page, demo/film, security packet, support coverage, and personal outreach list.                    | Founder + Platform + PMM   |
| D−7          | Publish the founder manifesto and distribute it through the site, LinkedIn, and newsletter.                                                    | Founder + PMM              |
| D-day        | Launch post, product film, proof quotes, public pricing, Product Hunt/Hacker News activity, press outreach, and live comment-response cadence. | Founder + PMM              |
| D+1 to D+5   | Publish one focused follow-up asset daily: governance, Spine, pricing, customer proof, and what design partners taught us.                     | Founder + PMM              |
| D+7          | Publish the first case study and an honest design-partner learnings post.                                                                      | Founder + Customer Success |
| D+14         | Complete launch retro: audience quality, conversion, incidents, evidence gaps, and the next 30-day operating plan.                             | Founder + all owners       |

During launch day, the founder runs 30-minute triage cycles with one owner for
site/product health and one for response/escalation. A product incident uses
the prepared status and incident communication path; a backup product film
keeps the narrative honest while the service is repaired.

## 8. Scorecard and review rhythm

### Technical release scorecard

| Measure                   | Green condition                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| Package release integrity | Public package checks pass on the shipped commit and published versions resolve/install as expected.      |
| Environment safety        | No shared test/prod stateful bindings; no warning overrides.                                              |
| Governed execution        | Approved actions complete with an auditable receipt; unapproved actions fail closed.                      |
| Service health            | Gateway and core dependencies meet their approved health/readiness checks throughout stabilization.       |
| Recovery                  | Alerts route to an owner and the rollback procedure has been exercised or reviewed for the exact release. |

### Commercial scorecard

The P0/P1 phase exit criteria are the primary GTM scoreboard. For the T1 launch,
track the canonical 48-hour and 30-day measures: unique visitors, demo/POV
applications, Starter/Growth signups, signup-to-activated-seat rate,
category-phrase pickup, newsletter net adds, and sales-qualified
conversations. Compare every number to the definitions in the Commercial OS;
do not introduce a public target or claim that has not been verified.

| Cadence                 | Review                                                                           | Decision                                                   |
| ----------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Every release candidate | Technical gate review and binding diff.                                          | Advance, remediate, or stop technical rollout.             |
| Weekly in P0            | Design-partner outcomes, activation, support signals, and pipeline.              | Adjust onboarding/POV; preserve scope discipline.          |
| Monthly                 | Founder-time allocation, channel quality, proof inventory, and claims freshness. | Reallocate effort only within P0 constraints.              |
| At public-launch gate   | Evidence review across technical, product, security, and commercial owners.      | Set date or retain No-Go.                                  |
| D+14 and D+30           | Launch and conversion retrospective.                                             | Feed durable content, sales, and customer-success motions. |

## 9. Authority, communications, and rollback

| Decision                           | Decision owner | Required consultation                              |
| ---------------------------------- | -------------- | -------------------------------------------------- |
| Technical test rollout             | Platform owner | Product and security owner                         |
| npm package publication            | Release owner  | Platform owner and Founder                         |
| Production rollout                 | Founder        | Platform, product, and security owner              |
| External technical announcement    | Founder / PMM  | Platform validates scope and claims                |
| Public T1 launch date              | Founder        | Platform, PMM, Product, Customer Success           |
| Rollback or incident communication | Platform owner | Founder; customer-facing owner for material impact |

No external announcement may imply that a capability is live before the
matching production gate has passed. No release may use a customer environment
as a test environment. If a technical, security, or governance gate regresses,
pause the campaign, communicate the verified state, and resume only after the
release decision is green again.

## 10. Immediate next actions

1. Create the environment-binding inventory and remediate the seven Cloudflare
   warning groups, beginning with the test-to-production Spine D1 overlap.
2. Provision/migrate isolated test resources and complete a warning-free test
   dry-run for the core profile.
3. Confirm npm organization access, approve the initial public package versions,
   and run the guarded public package release on the tagged release commit.
4. Deploy to test, execute the governed-action and fail-closed acceptance
   scenarios, then submit production evidence for explicit approval.
5. Start/continue the P0 design-partner motion and create evidence packets;
   do not schedule public T1 launch until the proof gate is complete.

---

## Related sources

- [Package and Deployment](PACKAGE_AND_DEPLOYMENT.md)
- [Architecture Lock](../architecture/ARCHITECTURE_LOCK.md)
- [Platform Lock v1.0](../architecture/PLATFORM_LOCK_v1.0.md)
- [GTM Strategy](../commercial/09-gtm/50-gtm-strategy.md)
- [Launch Strategy](../commercial/09-gtm/51-launch-strategy.md)
- [Product Marketing Guide](../commercial/04-product-marketing/20-product-marketing-guide.md)
- [Terminology Guide](../commercial/03-positioning-messaging/18-terminology-guide.md)
- [Annual GTM Plan](../commercial/13-operations/77-annual-gtm-plan.md)
