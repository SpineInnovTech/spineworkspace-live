# Automatic workbench entry; direct host installation still pending

2026-10-27. User correction: onboarding must do setup, rather than present setup instructions. Based on `84d861f54`.

## Implemented product change

The first-entry path is now sign in → verified organization creation/reuse → automatic permitted profile mapping → workbench. Multiple verified organizations still require the existing organization picker. The solution supplies the domain; the Gateway still owns membership and permitted roles.

Removed the required industry and organization operating-model form and the manual ChatGPT connection instruction screen. Unknown industry/model values remain unset; the app does not invent a product/services classification. These values are optional for workbench entry in the existing backend. Organization activation requirements remain independent.

One compact progress surface performs the actual API calls and navigates automatically. It has no role/domain picker, copy-URL task or Next button. On failure it shows a concise explanation, retry and sign-in recovery. The old welcome/identity/organization/discover/connect/review/ready URLs resume the same entry flow.

New entry reads verified membership, derives an allowed role from the selected solution, saves it only when needed, checks the saved profile and refreshes signed progress before opening the intended view. Generic entry preserves an existing saved profile. Existing industry and organization context survives a deliberate solution change. Historical domain cookies cannot silently trigger an automatic profile change. Neither membership nor shared organization schema is inferred from the browser.

The entry API fast path omits the optional organization-preference lookup, removing an unnecessary upstream wait. It retains the existing owner provisioner and organization reuse behavior. On retry after an uncertain save, the UI rereads persisted state instead of blindly repeating the write. Aborted/stale responses cannot navigate into an obsolete solution; stalled attempts time out; completed errors retain their meaning after the timer deadline. Progress does not certify organization schema readiness, host authorization or ingestion.

## Direct host connection is not complete

This change removes the instructional detour from required onboarding. It does **not** install or authorize ChatGPT automatically. Existing host controls remain in the workbench. The user was asked whether a published or privately distributed app link exists; no answer had arrived when this handoff was written.

The source audit found these concrete prerequisites:

1. Gateway `/connectors/chatgpt` reports an unpublished custom connector with an MCP server URL and OAuth issuer. It supplies no install/launch URL. The MCP descriptor also has no install URL. A verified host app entry point must be supplied through the owning configuration/descriptor.
2. The existing OAuth flow authorizes a registered host client and returns to its registered callback. Starting it directly from onboarding would not install an app inside ChatGPT. The marketplace installation endpoint records an existing external installation ID; its returned URL merely echoes the caller's return URL.
3. Return verification needs a trusted client-to-host binding and an attempt correlated to the principal and organization. The configured adapter is `openai-chatgpt`, while the earlier status BFF checks `chatgpt`. OAuth currently guesses the adapter from client IDs even though dynamic registration creates opaque IDs. Alias correction alone cannot prove a completed connection.
4. Only a verified connection receipt should advance connection state. A tenant-wide host inventory report or existing projection records do not prove that this user's installation or new ingestion succeeded.

A real completion path is: launch the verified host installer → provider-owned approval → resume automatically → verify the matching server receipt → open the workbench. It remains pending, rather than being simulated with an Open ChatGPT link, a fabricated receipt, or a SaaS-source connector relabeled as an AI host.

The separate onboarding/backend commits, D1 schema owner integration and other execution/storage/release gates remain as recorded in `docs/evidence/2026-10-27/next-blockers-and-onboarding-safeguards.md`. Removing a form does not complete those gates.

## Verification

- 246 web checks pass: automatic entry, 16 configured solution mappings and approved aliases, zero required input, destination preservation, existing-profile reuse, profile context retention, uncertain-save recovery, StrictMode, stale responses, stalled requests, authorization denial, signed-progress convergence, revoked membership and organization selection.
- A full index → server step → real component regression proves an old Account Success cookie cannot overwrite a saved Sales profile during generic entry.
- 20 local browser checks pass: all 16 entries without input, legacy connection URL/returning-user resume, desktop/mobile axe and overflow checks, and interrupted-entry retry. The matrix intercepts the destination for navigation proof. A separate check reaches the actual Account Success workbench route using the local QA identity and mock Gateway. No live identity/provider/data acceptance claim.
- Web TypeScript, scoped ESLint, all 31 architecture boundaries and `git diff --check` pass.
- Documentation check matches the unchanged 20-issue baseline.
- Read-only review identified the historical-cookie mutation risk and stale timeout; both were fixed and reviewed again.

Browser script, screenshots and logs are in `/workspace/seamless-onboarding-evidence`. The screenshot of preparation deliberately holds the local fixture response so the transient surface can be reviewed. No artificial delay was added to product code.

No push, deployment, provider approval or live migration occurred. This is an automatic workspace-entry implementation, not a claim of fully seamless host onboarding. There is no database migration in this change; reverting this continuation restores the previous entry UI without undoing the earlier signup and membership safeguards.
