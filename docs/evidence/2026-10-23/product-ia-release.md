# Product IA release checkpoint

The user requested committing and pushing the complete conversation work, then deploying it for testing. This includes the preceding signup/onboarding repair and the apps-wide routing migration. The existing connected `work` checkout is preserved; no published history is rewritten.

## Preflight

- Source baseline: `3f90b45ea2b2bd2145d4b26780f3439bc140cdfb`, matching current remote main at preflight.
- Final full web suite: 2,202 assertions passed, 2 baseline AI policy assertions failed across 203 files. The failures match the independently reproduced original-HEAD failures documented in `product-ia-migration.md`.
- Nine affected application builds, real web/shared routing typechecks, routing/marketing/architecture tests and the local production-browser journey passed. Affected lint has no errors.
- Default release target is the existing Customer Zero/test frontend. Worker domains are already owned by `spineworkspace-web-test`; public marketing has its existing independent test Worker. Identity, Gateway, admin service and MCP hosts retain their protocol owners.
- Local Wrangler OAuth is absent. The repository explicitly prohibits using the ambient unrelated-project Cloudflare token. Deployment must use an authorized Cloudflare connection; no unrelated credential rotation is included.
- The repository visual release evidence check is incomplete: the formal Account Workbench fixture, vision, accessibility and live-causality artifacts are absent in this checkout. Local IA screenshots/browser evidence exist separately. This is a test release for user evaluation, not a declaration of production release readiness.

## Rollout and rollback

Build with explicit test Gateway/identity public configuration, package with the existing OpenNext adapter, validate Worker bindings in a dry run, deploy the existing frontend target, then verify public routes and version metadata. No schema/data migration is needed. Preserve the previously deployed test version as the rollback target. A failed publication leaves the prior deployment serving traffic; a post-publication regression requires redeploying that recorded prior version.

Deployment status and exact commit/version receipts are appended after the operations complete. No production activation is claimed by this preflight checkpoint.

## Commit and package receipts

- The complete conversation implementation was committed as `81400aa100dddad9ba89ab701ccc11c925ec0631` and pushed to `origin/work`. Protected release branches were not changed.
- The commit-proof hook passed with five verification entries. The working tree was clean after the push.
- Next.js was rebuilt with the explicit test Gateway and Descope public project configuration. OpenNext Cloudflare packaging completed successfully using that build; skipping its redundant Next build avoids the local package-manager wrapper's attempted reinstall.
- Wrangler test dry run passed: 774 static assets, 23,622.65 KiB uncompressed Worker upload, 4,474.96 KiB gzip. Gateway, ProjectionCanvas, assets and public test configuration match the existing test target. A dependency-generated negative-zero comparison warning remains.

## Publication and account-review status

The initial authentication blocker was resolved using the connected Cloudflare API. No broad account API token was created. A native asset-upload session uploaded the frontend assets; a temporary, unbound KV namespace transferred compressed build chunks within the connector's request-size limit. The exact Worker version was staged and then activated, preserving service/secret bindings.

- Initial test source: `81400aa100dddad9ba89ab701ccc11c925ec0631`.
- Test Worker: `spineworkspace-web-test`.
- Published version: `36abc00f-e98e-4c7e-aab3-836da8b450b7`.
- Deployment: `544ab6cb-b68e-403a-8c0b-df41406c3dba`, 2026-10-23 13:46 UTC, 100%.
- Prior test version: `1da8ff89-2c32-4d3c-abad-f9456aa71ca2`.
- Anonymous browser checks confirmed login/signup controls and protected-route entry without a 404 or redirect loop. They did not verify an authenticated workspace session.

The user subsequently reported an interrupted sign-in and requested simpler onboarding. A new live Google-button probe reproduced Cloudflare 1102. Workers telemetry for ray `a4f14c395aeccd6e` showed `exceededCpu`, `cpuTimeMs: 10`, `wallTimeMs: 13`. This is a confirmed frontend hosting failure in that attempt; it does not exclude an independent provider problem. The connected Descope account denied access to the app's configured project after the user authorized selecting it. No provider configuration was modified.

The user then explicitly requested production testing at `app.spineworkspace.com` and only dev/prod environments. Production builds and publication are tracked in the follow-up evidence. The test deployment is historical evidence, not the final target. The saved browser profile has no persisted SpineWorkspace sign-in; the secure sign-in handoff was opened with user approval. No signed-in review is claimed until account identity and session continuity are verified.
