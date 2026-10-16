# E2E-First Delivery Doctrine — founder execution priority

**Status:** ACCEPTED — founder execution directive (2026-10-09)  
**Scope:** Spine Workspace delivery, UAT, and related deployment work, including corporate/public-site dependencies when they block the product journey.  
**Authority:** An **operational priority rule**, subordinate to constitutional canon, ADRs, and mandatory identity/security boundaries. It does not redefine the product or waive security controls.

## 1. One thing before cleanup

**Finish and demonstrate one complete, genuinely working end-to-end user journey that meets founder expectations before spending development time on routine secret rotation, API-key churn, vault migration, token rearrangement, or optional infrastructure/security hygiene.**

The user-facing product, not credentials administration or a green configuration audit, is the success measure. Do not turn an E2E deployment or UAT request into a secret-rotation campaign. Do not continually defer the journey to additional readiness work.

## 2. The prioritized journey

1. A previously unknown user can **sign up** through One Access, complete the necessary first-run onboarding, and receive the correct tenant/workspace membership, never a default or Customer Zero fallback.
2. The user can **enter My Work immediately** with authorized views; no mandatory connector-shopping or setup wizard blocks work.
3. The user can **discover and authorize a host/capability** within actual permissions, without redundant credential collection merely to switch hosts.
4. Spine builds **source-labeled business context**, related Work, and relevant goal/KPI/signal state without fabricating data or claiming missing sources are connected.
5. The Twin can **prepare a bounded proposal** grounded in that context; applicable **human approval and policy** govern any external effect.
6. The authorized connector/host executes, and **verification/reconciliation** establishes actual outcome and updates business context/continuity.
7. The same user can **log out, return, sign in and continue** with the correct authorized tenant/workspace and persisted state.

**First proof:** Pick one realistic vertical slice and carry it from user entry to verified outcome. Do not require every service, role, sector, host or integration to work before that proof.

**What is NOT a day-one entry feature.** A domain projection such as **Account 360** is an *output the Spine assembles over time* as agents gather and organize scattered context — it is not the entry experience and not a precondition for the journey. Day one is step 2: the user enters **one ready-to-work workspace** with authorized views, with no reengineering, setup wizard, or connector shopping required to begin. Do not gate the journey on a fully populated Account 360 (or any other rich domain view); gate it on *useful work from the first session*, with context deepening as the loop runs.

**Reuse connections; do not reinvent them.** The journey must not rebuild integrations the user already has. The user keeps working in their **host environment** (ChatGPT, Claude, and similar) and through their **existing work connectors, apps, and MCP servers**. Connection ownership stays with the environment that created it — host-controlled → managed provider → IW-native (AGENTS.md Capability-First Connectivity Canon). The product's job is continuity *across* what is already connected, not a new integration silo.

**Spine Network MCP is the continuity layer.** The Spine Network MCP / Plugin (package identifier `iw-spine-network`) is the single authenticated entry that threads the already-connected hosts and tools into one governed Business Context Spine and one continuous work loop. It is the continuity tool that connects everything already connected — not a second data plane, not a new memory authority, and not a replacement for the hosts' native capabilities. Agents use its governed Spine semantic tools (not raw servers) to collect, organize, and project context.

**UAT distinction:** Seeded demo-tenant runs are valuable to diagnose and demonstrate a generic product path, but must be labeled seeded. Formal UAT sign-off requires real connected data and evidence under the applicable UAT-0 no-fixtures rule. Customer Zero is only a normal tenant, not a privileged product default.

## 3. Credentials work is on hold, not the product

Until the above proof passes and the founder accepts it:

- **Defer** routine rotation and replacement of otherwise functioning secrets, API keys, tokens, OAuth client values, vault providers, and key-management reorganizations.
- **Do not** require credential inventory, sweeping secret audits, vault rewrites, new token naming conventions, or unrelated service reconfiguration as a prerequisite to an E2E attempt.
- **Reuse** existing valid bindings and authorized connections for testing. If a required credential genuinely cannot authenticate, use the **smallest repair to restore the specific path**, then resume testing.
- **Record** non-blocking credential-maintenance work in the backlog, without opening a parallel workstream or repeated approval requests.
- **Do not print, transmit into source control, or expose** secrets in logs, tests, messages or artifacts. Existing secret-reference, authorization, tenant-isolation and approval rules remain enforced.

### Narrow safety and continuity exceptions

An exception is permitted only for (a) a **verified exposed or compromised credential**, (b) a **revoked/expired credential that demonstrably blocks the chosen E2E step**, or (c) an **immediately exploitable material security issue or mandatory security requirement** that makes continued operation unsafe. Apply the minimum safe containment/repair and return directly to the E2E journey. A potential issue, generic best-practice recommendation, or speculative key hygiene is **not** sufficient to halt UAT.

Any previously exposed login credential remains a security exception; that does **not** justify rotating unrelated integrations.

## 4. Agent execution contract

Every agent or coding assistant working on the prioritized slice must:

1. Report the **current E2E step**, evidence, exact blocker and next smallest fix.
2. Prefer deploying/testing what is already built before creating new architecture or keys.
3. Fix one observed blocker at a time; retest the same journey; preserve source-of-truth governance and tenant isolation.
4. Never equate merged code, available infrastructure, successful HTTP response, or a green CI build with an end-to-end **verified business outcome**.
5. Explicitly label demo/seeded versus live-connected results and avoid false success claims.
6. Keep credential maintenance **deferred** in reporting unless a narrow exception above is verified.

**Exit condition:** One complete, live-connected, authorized journey is demonstrated with reproducible entry, execution/reconciliation evidence, returning-user continuity, and explicit founder acceptance. Only then revisit deferred routine secret/key lifecycle work.

**Working rule:** **E2E first. No credential churn as a substitute for a working product.**

## 5. The primary difference the journey must demonstrate

"People have data, tools have data, and AI builds its context" is true of every product on the market. It is not the differentiator and must not be presented as one. The journey above exists to demonstrate what is actually different and defensible:

1. **Human and AI work on the same business context** — not the AI in a separate chat with its own private scratchpad. The same governed Spine context feeds both the human's and the AI's projection.
2. **Agents do the hard work; the user keeps control.** Agents collect context from diversified, scattered tools, organize it into the Spine, project it by relevance, and surface **proposals plus the context behind them**. The user decides whether to act. The AI proposes; Governance enforces that the human decides on any consequential effect.
3. **Useful from day one.** One workspace, ready to work in, with no reengineering — not a blank canvas the user must assemble.
4. **We do not reinvent connections.** Hosts, connectors, apps, and MCP servers the user already has are reused in place. **Spine Network MCP establishes the continuity between the tools and hosts already connected.**

The defensible position is therefore the **continuity + shared-context + governed-control layer on top of an ecosystem the user already owns** — not another AI assistant, not another integration marketplace, not another agent platform. Every E2E claim about this difference is subject to the Marketing Claim Validation Gate (`docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md`): until runtime-proven, cross-host continuity and "connected" states are **design intent**, not verified behavior. Current posture remains Customer Zero / Controlled Beta.
