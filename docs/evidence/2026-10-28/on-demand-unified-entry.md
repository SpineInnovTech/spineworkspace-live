# On-demand release and unified frontend entry

Date: 2026-10-28. Candidate based on `d95e1b2777029f7a00cc508769e52e1a3ba43a88`; the containing commit records this repair. Scope: SPINE-UI → SPINE-AUTH → SPINE-OPS → SPINE-VERIFY. This is local implementation evidence, not full go-live certification.

## Changes and concrete cause

- The CircleCI source restricted normal validation on `main`/`staging` and required a native scheduled trigger for `daily-production`. Ordinary CI now validates every lane. Explicit `release_mode=release` runs immediately when requested; validation precedes the protected approval and publisher. Scheduled release triggers are rejected. The saved project schedule is an external setting and has not been disabled by this source edit.
- Explicit registered service selection replaces the absent global production-baseline tag. `release_services=web,marketing` requires the frontend pair. A partial release records only its selected targets and cannot certify the whole fleet.
- Production Web and Marketing were still serving October 25 code. Web's public `/` also rendered an independent landing page. Web root now enters guarded My Work; Marketing remains the public owner. Existing production solution owners need the coordinated handoff, including all 13 canonical domains and retained aliases. No domain is designated the proving ground.
- Both frontend versions upload before activation; the publisher resolves only the versions bearing this workflow's tag and full source SHA. It records existing versions and custom domains, activates compatible code, checks for ownership drift, then applies explicit route transfers. Automatic failure recovery restores both changed versions and the saved routes. No generic push publisher was enabled.
- Marketing preserves bounded workspace destinations through login/signup, including bare `/workspace`; Web recovers the selected domain from the bounded destination. Open redirects remain denied. Public navigation returns to Marketing rather than re-entering Web's auth redirect.
- Production onboarding signing now rejects the development fallback before workspace provisioning. Session errors return a recoverable response without partial cookies, with bounded server diagnostics. Login has loading/retry states and consistent mobile/light/dark layout.

## Executed validation

Logs and browser captures are retained in `/workspace/artifacts/production-readiness/on-demand-entry/` for this execution environment.

| Check | Result and boundary |
| --- | --- |
| Marketing unit tests | 441 passed in 20 files; routing, destination and component contracts |
| Web authority gate | Typecheck and 468 tests in 34 files passed; fixtures/local SQLite, not provider execution |
| Release planner, prerequisites, frontend routes/versions, initial data, schema and target detection | 92 tests passed; simulated API mutations, no production route writes |
| Architecture, runtime boundaries, deployment policy, governed URL/wiring and evidence checks | Passed locally; no live tenant acceptance claim |
| Web and Marketing production OpenNext builds | Passed with existing toolchain warnings; dependency manifests/lockfile unchanged |
| Marketing production-build browser suites | 40 passed, including all-domain entry, desktop/mobile keyboard handling, automated WCAG A/AA and actual brand captures |
| Web production-build browser shell | Light/dark at 1440×900 and 390×844: brand visible, no horizontal overflow, guarded root destination preserved. Descope CDN requests failed with `ERR_TUNNEL_CONNECTION_FAILED` in this execution environment; retry state captured. No authenticated session submitted |
| Shell syntax / diff | Release shell syntax and whitespace checks passed |

One initial authority run exposed an approval fixture relying on the production development-signing fallback; the fixture now supplies an explicit non-authority test key. A subsequent concurrent build/typecheck run raced on generated `.next/types`; final build and authority checks ran sequentially and passed. Neither failure was hidden by weakening assertions.

## Minimal live configuration repair

The missing `IW_ONBOARDING_SECRET` was created in the existing production Infisical project through its official MCP server and independently read back in memory. Its value was never logged or committed. A secret-only Web version was uploaded and compared against the active version before activation.

- Previous Web version: `f4129f51-3616-47a2-aa26-37ecefd40c8b`.
- Activated Web version: `afac7c55-b2b9-4e81-9dd3-913d068d5e56` at 05:43 UTC.
- Independent readback: signing binding present; script unchanged; every other binding and all custom domains unchanged.
- Receipt: `onboarding-binding-receipt.json` in the artifact directory above. This did not publish the new frontend UI or alter SSL.

## Rollout, rollback and remaining gates

Promote this repair into dev, then the existing dev → staging → main source train. Require the current commit's CI gate before promotion. Build and validate the explicit frontend pair, inspect the recorded route snapshot and previous versions, approve the protected on-demand publisher, and verify public HTTPS/domain ownership and screenshots. Automatic rollback uses the captured versions and domain snapshot together. Preserve the new signing binding when preparing any older-code recovery; removing it returns to the insecure fallback configuration.

At evidence time, the old dev candidate's CircleCI gate was failed. The CircleCI API returned HTTP 403 at the CONNECT transport boundary, so its failure logs, native schedule settings and dispatch remained inaccessible. GitHub statuses are observable. Neither the existing failure's root cause nor the saved schedule's disabled state is claimed here. The new repair must receive its own CI result.

Full production readiness remains blocked on frontend publication, fresh Descope signup/login and membership resolution, ChatGPT consent in an authorized user-selected workspace, real authorized execution, independent provider readback, and return/resume. Downstream runtime authority/data-placement and remaining schema/security prerequisites retain their existing evidence status. No live customer action, migration 107 application, model hardcoding or TEST-fleet recreation occurred in this repair.

## PR #694 review repairs

The initial commit `292c7025550337d8b24bbbbf872a81dcb05ea1c6` passed CircleCI. Review then exposed two gaps; the follow-up requires its own CI result before merging.

- The pinned OpenNext `runWrangler` uses a second shell. Reproduction with an argv-only child split the previous upload message into `Production`, `candidate`, and the SHA. Upload and exact-version lookup now share the whitespace-free `production-candidate-<full SHA>` annotation. A regression invokes the actual pinned wrapper with an inert argv recorder, proving the complete message survives; no Worker upload is performed. Wrangler is loaded only by route snapshots, preventing its proxy notice from contaminating machine-readable version/message stdout.
- A solution signup link with `next=/workspace/my-work` retained its domain only in the outer login query, which session exchange did not carry. The auth resolver now embeds the known domain in generic workspace return paths while preserving their query/fragment and any explicit projection. Tests traverse real Marketing link generation, Web auth resolution, fixture-backed membership/session destination resolution, and onboarding domain recovery for all 16 declared doors (13 canonical plus aliases), with both login/signup and both generic return paths.
- Follow-up validation: Web typecheck and 485 authority tests passed; 43 targeted entry/onboarding tests passed; 82 release/control tests passed, including the installed-wrapper regression. Shell syntax, whitespace and evidence checks passed. Logs are `review-*.log` under the artifact directory above. No additional production mutations occurred.
- Network checks still show this chat's attached runtime enforcing restricted revision 1: GitHub HTTP 200, CircleCI/Descope CONNECT 403. This is distinct from the old dev build failure and from any Descope trial notice. Production builds and Gateway config identify Descope project `P3KImUawqbaEhUX8Ihoep2ojGTNt`; trial status must be verified against that exact project, not an unrelated connector project.
