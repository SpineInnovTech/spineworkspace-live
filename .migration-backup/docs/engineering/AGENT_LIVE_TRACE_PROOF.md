# Authorized non–dry-run agent journey — live proof checklist

Date: 5 October 2026  
Prerequisite: deployed Gateway → `iw-agent-runtime` binding, Pipeline canonical Work writes, `PIPELINE_SERVICE_SECRET` on web BFF.  
**Dry run remains the Work drawer default** until this checklist is signed for a target environment.

## Boundaries (code — pre-trace)

| Boundary | Implementation |
|----------|----------------|
| Failed/partial runs | `deriveAgentRunOutcome` (proposal-only ⇒ **partial**, not verified success) + staging metadata `outcome_status`, `audience: ai` |
| No client evidence refs | `assertNoForeignEvidenceRefs` on manual stage |
| Foreign Work | `verifyWorkIdForTenant` (session spine list + tenant match) |
| Foreign participation | `verifyParticipationForSession` (TenantBrain payload + tenant brain key) |
| Not org truth | `org_memory_grounding: false`, `publication_state: staging_only` on candidates |
| Publication | Exact-version memory review remains **separate** from staging |

Brain panel counts = **visibility only**, not proof of external action.  
`memoryCandidateId` = **staging queue id** after Pipeline write — not approved organizational memory.

## Trace record template

Record for each run: git revision, env profile, Gateway URL, tenant id, user id, workspace id, correlation id.

| Checkpoint | Required evidence | Recorded ids / notes |
|------------|-------------------|----------------------|
| Identity & context | Trusted tenant/user/workspace; permitted entity; context version | `tenantId`, `userId`, `workspaceId`, `contextVersion`, `entityId` |
| Durable coordination | Pipeline `work_id`; DO participation retrievable via returned `participationId` | `work_id`, `participationId`, GET `/api/agents/participation/:id` body hash |
| Proposal & authority | Persisted proposal; exact approved plan/version; authorized reviewer | `proposal_id`, `approvalId`, handoff package id |
| Execution | Bound capability; execution id; provider result; honest partial/failure | `capabilityId`, `executionId`, provider status payload |
| Verification | Independent readback; expected vs actual reconciliation | readback source ref, reconciliation record id |
| Context refresh | Updated Work + permitted Human/Twin projections | work row version, projection etag |
| Memory | Staged candidate with evidence, scope, lineage; **excluded** from approved-memory grounding | `memoryCandidateId`, pending queue row, confirm not in approved fetch |
| Continuity | New session resumes same Work, outcome, commitments | session id, continuity checkpoint id |

## Execution steps (bounded)

1. Confirm env bindings (Gateway cognitive/brain, Pipeline work POST, BFF secrets) — no code change.
2. Single Work surface, one permitted agent, **dry run off**, minimal prompt.
3. Capture JSON from `POST /api/agents/execute` (`participation`, `runOutcome`, `memoryCandidateId`).
4. `GET /api/agents/participation/{participationId}` — must match work and agent.
5. `GET /api/agents/brain/state` — counts may move; do not treat as execution proof.
6. Complete governance path (approve → capability/Hermes) in same correlation trace.
7. Verify memory candidate on pending queue only; confirm absent from `/api/memory-promotion/approved` until human decision.
8. Open new session; resume Work — same `work_id` and open commitments.

Store evidence under `docs/evidence/YYYY-MM-DD/agent-live-trace-{correlationId}.md`.
