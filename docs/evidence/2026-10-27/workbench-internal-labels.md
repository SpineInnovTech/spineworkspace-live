# Keep internal mapping codes out of Workbench labels

User direction: identifiers such as E01/E02 and S1/S2/S3 exist for mapping and must not appear in ordinary user-facing labels, badges, tooltips or accessible names.

Removed redundant S2 Canvas, S3 Spine Twin and S4 Library badges. These mappings remain in source comments and nonvisual `data-surface-code` attributes. Existing routes, component test IDs and state keys are preserved. No visible E01/E02 labels were found in the current checkout.

Related presentation cleanup removes S6 milestone prefixes from runtime-verification buttons/messages, L1/L2 layer references from the affected Workbench/settings copy, and numbered architecture-rule citations from Twin explanations and empty states. Useful names and policy explanations remain. Business record IDs, approval controls, priorities and actual service names such as AWS S3 are not mapping badges and were not altered.

Validation:

- 47 existing tests pass across UnifiedWorkbench, TwinWorkSurface, TwinProjectionSurface, RoleWorkbenchSurface, SpineNetworkView and SettingsSurface. Updated existing copy assertions; no new implementation-mirroring tests.
- Frontend TypeScript check passes.
- Architecture boundary checks and `git diff --check` pass.
- Local Chromium preview at 1440 and 390 pixels inspected. Twin surface reports `data-surface-code="S3"` while rendered text and its accessibility snapshot contain no E/S mapping codes.
- Screenshot: `/workspace/workbench-ux-evidence/twin-workbench-preview.png`; mobile: `twin-labels-mobile.png`. Logs: `/workspace/workbench-label-{tests,typecheck,browser,boundaries}.log`.

This is a local presentation change on top of `ab2f0d623`. No deployment or backend contract change. Earlier sessions' unpublished commits remain outside this checkout; apply the same naming rule when reconciling those changes.
