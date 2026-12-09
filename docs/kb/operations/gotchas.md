# Gotchas

[Back to index](../README.md)

- **Run nested pnpm commands from inside `.migration-backup`.** Running pnpm against the imported repo from the scaffold root can rewrite the scaffold's lockfile and workspace config. The workflows also pass `--config.manage-package-manager-versions=false` for this reason.
- **Keep `turbopack: {}` in `.migration-backup/apps/platform/next.config.mjs`.** Next.js 16 `next dev` uses Turbopack and refuses to start when a `webpack()` hook exists without a `turbopack` key. Re-add it after syncing the file from GitHub.
- **The Vite folders for the Spine apps are not the live apps.** `artifacts/spine-workspace/src` is an incomplete migration copy and `artifacts/spine-platform/src` is a placeholder. Edit `.migration-backup/apps/web` and `.migration-backup/apps/platform` instead.
- **Spine Workspace needs the SDK built first.** The workflow builds `@spineworkspace/sdk` before starting Next.js. If imports from the SDK fail, rebuild it.
- **Artifact scripts need `PORT` and `BASE_PATH`.** Workflows set them; a plain shell does not.
- **Use base paths in app code.** Never call `/api/...` from root; prefix with the artifact's base path.
- **Signed in is not authorized.** Do not treat a session as admin or tenant membership; the Gateway decides workspace authority.
- **Never simulate integration state.** A local toggle or a 200 response is not proof that a connection or view works.
- **No direct production database access from Replit**, and no direct AI writes to canonical business truth.
- **Regenerate, do not edit, generated code** in `lib/api-client-react` and `lib/api-zod`.
- **Brand:** write SpineWorkspace; do not reintroduce IntegrateWise branding; never depict Spine as a backbone.
