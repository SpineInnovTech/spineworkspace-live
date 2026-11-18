# AI Home chat shell

**Status:** Proven locally for the view. **In progress** for a signed-in browser send.

## What changed

`/intelligence/twin` mounts a three-pane chat shell. Ask and admitted records use `/api/v1/workspace-twin`. The retired `/api/v1/twin` route remains HTTP 410. Session answers are not stored as durable run history. Saved proposals stay on the workspace Twin assign path. Work-link readbacks remain when a saved Work reference is present.

## Checks

- `pnpm --filter ./apps/platform test` — vitest 87 files, 733 tests passed, then `verify-twin-home.mjs` and `verify-twin-runtime.cjs` 43 passed, 0 failed.
- The view test covers a selected run rendered as a thread, denied history distinct from an empty window, a proposal labeled "Not an approval", a missing model route shown as unavailable, and search plus New chat over the loaded window.
- Desktop and narrow screenshots of a temporary unsigned preview, plus the real `/intelligence/twin` sign-in gate, were captured locally. The preview route was not kept.

## Boundary

This does not prove a live model response, exact-plan approval, or execution. The Platform shell requires a Gateway-verified One Access session. `ONE_ACCESS_LOGIN_URL` is unset here, so the signed-in route stops at "Sign in required". Browser clicks on the preview did not change React state because this environment's Next.js dev websocket handshake fails and the page client does not hydrate. The same hydration limit was observed on the existing web app at port 3000.
