# Release readiness after PR consolidation

Date: 2026-10-27. Recommendation: do not promote to production yet. Founder authorization to merge and go live is established; the remaining gates are concrete product/release defects and missing evidence.

## Lifecycle evidence

| Stage | Current evidence | Remaining gate |
| --- | --- | --- |
| Solution entry | All canonical domain doors plus aliases retained; marketing tests/build/browser evidence committed | Exact release host ownership, deployment and routing readback |
| Authentication/membership | Verified identity, active D1 membership and safe return-path logic; focused local tests | Fresh Descope signup, multi-membership choice and expired-session acceptance |
| Onboarding/initial useful work | Automatic domain profile, nonblocking initial-data request/poll and background sync UI | Fix restricted-role discovery; real authorized source ingestion and refreshed projection |
| Workbench/context/Twin | Authorized route guards, restored renderers, truthful KPI mapping, scoped drafts | Remaining fabricated platform/Twin states; real proposal/model admission |
| Approval/execution | Local Govern/Hermes proofs exist with provider substitution | Inbox approval/capability preservation, fresh S5 authority, actual host consumer |
| Outcome | In-memory probes reproduce false reconciliation | Independent provider readback, canonical promotion and truthful persisted receipts |
| Return/resume | Signout clears identity/cache; returning identity reverified | Trusted Continuity calls, actor-bound personal memory and real cross-host resume |
| Release | Dependency compatibility and architecture checks pass | Correct named bindings, release target inventory, TEST bootstrap, fresh immutable journey evidence |

## Ordered remediation

1. **Authority and entry (P1, locally repaired; deployment/live acceptance pending):** Gateway auth.ts generic metadata update can self-grant allowed_domains. Remove unsupported generic writes; preserve strict active-membership work_profile updates. domain-grants.ts omits TAM from owner/admin grants; auth/me filters restricted-role options using the already-selected presentation profile. Cover every supported solution and denied/revoked memberships.
2. **Outcome truth (P1; false claims locally repaired, actual host write verification still blocked):** Receipts now require persisted canonical closure. Legacy host writes remain unverified because approved desired fields, trusted claim time and independent source provenance are unbound; reporter claims cannot certify them. Wire the complete approved contract and real provider readback before release. [Receipt evidence](verified-outcome-receipts.md), [host boundary evidence](host-outcome-claim-boundary.md).
3. **Personal continuity (P1; query selection locally repaired):** Continuity assembly/recall now bind personal reads to the verified actor and reject unverified team/role hints. Twin Continuity calls still omit the required private assertion and silently degrade to no memory; session ownership and external provider visibility remain open. Verify actual service-to-service calls and revocation. [Local evidence](personal-memory-authority.md).
4. **Execution (P1):** Connector→Loader dispatch loops back to Connector with wrong target/missing service authorization; proof.echo and fake provider adapters mask the seam. S5 preflight is optional and absent at Hermes call sites. Wire admitted host execution with membership, consent, delegation/revocation, idempotency and independent readback; do not introduce hardcoded models.
5. **UI action/state truth (P1/P2):** Inbox substitutes email.send and can label pending/failed responses completed. Preserve proposal capability/inputs, acquire actual approval and distinguish acknowledgement from verified outcome. Replace reachable canned Twin responses and activation verified defaults with actual unavailable/ready state.
6. **Deployment configuration (P1; local declarations repaired):** Gateway/Govern named binding checks now pass and are hard release prerequisites. Signals prod matches live read-only metadata, but its database reports zero tables and TEST Worker/DLQ are absent. [Evidence](governed-release-topology.md).
7. **Release execution (P1; foundational inventory repaired):** Spine/Govern/Signals are real release targets. Other changed unregistered standalone Workers now stop planning; complete their lanes/rollback identities. TEST frontend first-deployment bootstrap, owned rollback/cleanup and immutable receipts remain open. Broader CircleCI soft checks and GitHub gate differences require explicit required-gate accounting.
8. **Validation and live acceptance:** Repair stale browser setup to establish real fixture membership/profile before asserting entry. Keep production guards and negative assertions. Run serial browser suites, desktop/mobile/keyboard checks, fresh signup, a founder-selected domain action/readback and returning-user cross-host continuity. All13 domains need entry/projection coverage; no domain is preselected as the proving ground.

Current remediation evidence: [domain-entry-authority.md](domain-entry-authority.md), [verified-outcome-receipts.md](verified-outcome-receipts.md). The diagnostic82-case browser run completed54passed/28failed; it is not a release pass.

## Still outside completed proof

Migration107 live application/target approval, storage replay and tenant-reference protection, scheduled execution ownership and full memory retention/deletion remain explicit release prerequisites where needed by the selected journey. Existing20 documentation-check issues are not silently cleared. No production deployment or live provider outcome is claimed.

Detailed review and reproduction artifacts are in /workspace/artifacts/release-consolidation/ (customer-entry-and-pr665-audit.md, work-route-data-audit.md, governed-outcome-review.md, governed-minimal-remediation.md, continuity-memory-remediation.md, release-blocker-patch-recommendations.md). Historical review commit26889a0 remains preserved in the other checkout. Findings must be rechecked against each remedial commit and deployed version.
