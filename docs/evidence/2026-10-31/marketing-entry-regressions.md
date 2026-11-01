# Marketing entry regressions — 2026-10-31

Source baseline: `6bfbfff996dd31cd9206b74e2d12668fc4ee40f5` on `SpineInnovTech/spineworkspace-live`.
Scope: product marketing → app authentication handoff. This is source/local evidence, not a production or authenticated-journey sign-off.

## Observed defects and repair

- Apex `/login?solution=finance` and `/signup?entry_domain=finance` discarded the selected solution and sent the user to generic My Work. Registered public solution hints now use the same bounded login/signup builders as the domain doors. A safe explicit workspace destination remains intact; unknown hints and unsafe return paths are dropped.
- Solution-host legacy `/auth`, `/auth/login`, `/auth/sign-in`, `/auth/signup` and `/auth/sign-up` shortcuts returned users to the landing page. These shortcuts now enter app authentication with the host's domain intent. Caller-supplied conflicting domain hints cannot replace the solution host.
- `/solutions/product` was a declared public alias of Product & Engineering, but the lookup returned no door because `product` also names a distinct operational projection. Public aliases now resolve through the public catalog before operational fallback. No operational projection identity was changed.
- Sales, Finance and Business Operations doors still rendered notes limiting the product to Account Success and Technical Account Success. These notes now state permissions, supported-connection, approval and verification limits without privileging two domains. The same stale restriction was removed from retained home/product narrative constants.

## Proof

The new alias regression failed on the baseline (`product` returned undefined). The new middleware cases failed on the baseline in 18 tests, including all 16 solution-host shortcuts. After the changes, the following 11 suites passed, totaling 250 tests:

```text
apps/marketing/middleware.test.ts
apps/marketing/lib/launch-solutions.test.ts
apps/marketing/lib/workspace-lenses.test.ts
apps/marketing/lib/site-links.test.ts
apps/marketing/lib/workspace-entry.test.ts
apps/marketing/lib/release-environment.test.ts
apps/marketing/lib/m3-subdomain-auth-adversarial.test.ts
apps/marketing/lib/milestone-1-stress-challenge.test.ts
apps/marketing/lib/marketing-positioning.test.ts
apps/marketing/lib/marketing-canon-guard.test.ts
packages/workbench-config/src/solution-entry-contract.test.ts
```

The existing adversarial suite verified all 13 canonical doors and the three compatibility doors, all 16 metadata/content resolutions, safe app auth URLs, and the disjoint production host inventory: Marketing 18 hosts; Web 6 hosts; intersection empty. The environment suite verified that TEST/preview links remain in their environment. The alias regression covers every declared public alias.

Tests ran against source extracted through the GitHub connector in an isolated stage, using the installed Vitest 3.2.4 runner and actual Next 16.4.1 `NextRequest`/`NextResponse`, with local path aliases to unchanged repository packages. Next's bundled middleware and response documentation was read before the edit. This did not run a full repository install, build or typecheck; required CI checks remain the release gate.

## Boundary and rollout

The changes select presentation/return intent only. One Access still determines tenant/workspace membership and permissions. Personal, AI and organizational memory, grants, governance, approval and execution code are unchanged. No Worker host ownership or deployment configuration changed. No Descope binding was present in the inspected marketing entry path.

The current source homepage already renders all-domain SolutionLinks. Older live homepage wording does not establish that current source was deployed. Post-deployment browser checks, real-user authentication, returning-user continuation and a live-connected approved/verified outcome remain separate proof obligations. Publish only through the repository's approved CircleCI release flow. Rollback is the prior source/Worker version through the same flow; no migration or binding changes are required by this slice.
