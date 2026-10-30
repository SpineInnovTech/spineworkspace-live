# Production login smoke — OpenNext preview props

Date: 2026-10-30. Pipeline 282, workflow `1da2e7e2-9646-499d-bf46-bec8d14649c1`, job `c1c5c1b3-2915-46c9-b2b2-894054c4c32d` (`publish-production`). Source `5a255d976`. No new production publish was started.

## What the job recorded

Web version `feb40b3d-e3f2-4e33-a63d-b6edb35a6fb9` reached 100% traffic. The next command was the production web smoke. It threw at `scripts/circleci/frontend-smoke.mjs:21`, called from line 25:

```js
if (response?.status() !== 200 || new URL(page.url()).origin !== new URL(url).origin)
  throw new Error("Unexpected frontend response or environment redirect");
```

For `web` + `prod`, line 25 requests `https://app.spineworkspace.com/login`. The job log does not print the HTTP status or a `Location` header. The throw happened before the heading wait, so the document was not HTTP 200 on that origin. Marketing was not activated. Web was rolled back to `afac7c55-b2b9-4e81-9dd3-913d068d5e56`.

## Cause

That publish built Next.js 16.4.1 with `@opennextjs/cloudflare` 1.20.8. Next.js 16.4 reads `.next/server/preview-props.json` while constructing the server. OpenNext 1.20.8 does not inline that manifest and throws `Unexpected loadManifest(/.next/server/preview-props.json) call!` on the request. An uncaught Worker exception is the non-200 response the smoke check rejects. It is not a redirect to another host. OpenNext 1.20.12 and later inline `preview-props.json`. This change resolves 1.20.14 for web and marketing.

## Live readback

`https://app.spineworkspace.com/login` returned HTTP 200 with no redirect and still serves `/_next/static/chunks/app/login/page-3d9a81e387c97107.js`, the rolled-back bundle. A same-origin HTTP 200 passes the entry check. This readback does not prove the new Worker; that version is no longer receiving traffic.
