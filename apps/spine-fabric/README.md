# Spine Fabric (`apps/spine-fabric`)

The customer application for business context, data, knowledge, memory and continuity (ADR-2026-12-02-02). It is
an experience layer over the canonical backend: sign-in comes from One Auth, every read goes through the Gateway via
`@spineworkspace/sdk`, and it holds no credentials, storage or backend of its own. Physical storage controls stay in
Platform Admin.

- **Shell:** `@spineworkspace/app-shell` in the Spine Workspace (`workspace`) appearance, light sidebar.
- **Modules:** the 28 modules in `src/lib/modules.ts`, one route each; they must match the Master Screen Registry
  (`config/screens/fab.yaml`), which `src/lib/modules.test.ts` enforces.
- **No session yet:** until One Auth is wired (Pure Platform plan step 11) every page shows the signed-out state and
  reads nothing.
- **Designs of record:** UX Pilot section 07 (PLT-SFS-*) and the 2026-12-02 additions; see `docs/frontend/screen-registry.md`.
- **Not deployed:** no Worker or host yet (plan step 12). The Platform Console keeps serving its context pages until
  then; they redirect here only once Spine Fabric has a live host.

```bash
pnpm --filter @spineworkspace/spine-fabric dev
pnpm --filter @spineworkspace/spine-fabric test
pnpm --filter @spineworkspace/spine-fabric build
```
