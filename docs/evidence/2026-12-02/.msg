feat(workbench-config): application-scoped session policy, and correct the readiness count

Replaces the parent-domain cookie helper with session-scope.ts. Applications hold their own cookie name and
verification purpose, which is what packages/session is built for; a cookie on the registrable domain would be readable
by every subdomain, including legacy apps and the public site. sharedDomainCookie() therefore refuses by default and
returns a cookie only with a named approver, an ADR reference, at least two approved hosts, explicit revocation,
sameSite not "none" and a lifetime within the 8-hour policy.

Records Clerk as the canonical identity authority (ADR-2026-12-02-04) with Neon Auth transitional, correcting the
earlier evidence document which described the implementation state as the decision. Also corrects deployment
readiness from 5/7 to 4/7 canonical applications registered (marketing, agentic-home, spine-fabric, admin), with
legacy apps/web counted separately in the 66-binding registry.

Proof: packages/workbench-config vitest run {session-scope,switch-context,application-switching} -> 16 passed;
packages/workbench-config tsc --noEmit -> clean
Boundary: policy and documentation; no cookie issued, no identity path changed, no deployment
Trace: SPINE-SEC -> SPINE-VERIFY
Evidence: docs/evidence/2026-12-02/session-to-switch.md
