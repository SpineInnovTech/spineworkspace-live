# CircleCI organization alignment — 2026-11-01

Status: Configured in source; remote sidecar validation pending.

The founder requested an exact match with the CircleCI organization used in the cloud browser.

## Verified identity

- Browser-observed CircleCI organization UUID: `8d2e8708-515d-473c-9303-98cb5a14087b`.
- Browser-observed organization URL slug: `JSA3nKkCdgedbRTK2buZxe` (not a UUID).
- Browser-observed project UUID: `53005e6e-a922-4a3d-824a-8081b97fd8ee`.
- Browser-observed project URL slug: `BFTtRk2FwtRpXFtNdfVRRX`.
- The existing `.circleci/deploy-environments.json` independently uses the same organization UUID.
- GitHub repository: `SpineInnovTech/spineworkspace-live`.

Browser task carrying the organization UUID:
https://app.circleci.com/agents/circleci/8d2e8708-515d-473c-9303-98cb5a14087b/chat/3fcfa98a-88a5-45c5-9297-ac44ae8a7458

## Correction

Set both `.chunk/config.json` aliases, `orgId` and `orgID`, to the verified browser UUID. Align `vcs.org` with the current GitHub repository owner.
The old UUID `56de6307-ac6e-4364-af3e-95d1f0eaab00` remains only in historical evidence found by repository search; historical records were not rewritten.

Remove the automatic `validation.sidecarImage` selection of `4c3db1bc-3a1f-44b3-9da0-9b1a56dd4c63`. That snapshot was saved with the old organization and its ownership in the selected organization has not been verified. This removes a source reference only; it does not delete any remote snapshot or sidecar. Before restoring it, list snapshots in the verified organization and confirm an exact match, or create and validate a new snapshot there.

## Proof and limits

Parsed both JSON files and ran six assertions: both Chunk UUID fields equal the browser UUID, deploy registry UUID equals it, GitHub owner/repository match, and no unverified snapshot remains selected. All six passed.
This was a source/configuration check, not a successful sidecar launch. Chunk CLI is not installed/authenticated here and the cloud-browser connection currently times out; the identity above comes from the already observed session and is corroborated by the deployment registry.

No CircleCI organization/project was created, moved or deleted. No credentials were changed. No production deployment occurred.
The active promotion PR must validate its updated exact candidate before merging. Protected release approval, rollback, markers and success tags remain unchanged.

Trace: SPINE-OPS → SPINE-VERIFY
