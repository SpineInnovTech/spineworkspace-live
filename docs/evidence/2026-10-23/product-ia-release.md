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

Publication is **Blocked** on deployment authentication. There is no local Wrangler OAuth login, and the existing Cloudflare test Worker has no configured Builds pipeline or build token. Automatic approval review rejected creation of a temporary API credential because Workers edit permissions covered the account and route permissions covered the project zone. No credential was issued and no publication occurred. Explicit user approval or an existing authorized deployment login is required to proceed.

The previously observed test Worker version `1da8ff89-2c32-4d3c-abad-f9456aa71ca2` remains the rollback reference. It is not claimed as this conversation's deployment.

The user additionally requested a post-deployment Workbench review as their own account, followed by repairs for reproduced defects. The connected primary browser profile has no recorded SpineWorkspace sign-in; a secure browser sign-in choice was requested. No password, session token or identity bypass is required or accepted in chat. No signed-in review or user-account mutation has been performed yet.
