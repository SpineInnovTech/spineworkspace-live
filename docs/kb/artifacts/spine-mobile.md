# SpineWorkspace Mobile

[Back to index](../README.md)

## Purpose

An Expo (React Native) companion app for approvers. It shows the workspace summary, connections, governed work, and pending approvals from the Spine Gateway (through the API Server), lets approvers approve or reject plans, and receives push alerts for high-risk approvals.

## Preview and runtime

- Preview path: `/mobile/` (local port 19741)
- Development workflow: `artifacts/spine-mobile: expo` (`pnpm --filter @workspace/spine-mobile run dev`). Scan the Expo QR code to open it on a phone, or use the web preview.
- Production: `artifacts/spine-mobile/scripts/build.js` builds a static bundle and `artifacts/spine-mobile/server/serve.js` serves it.

## Screens

| Screen | File |
| --- | --- |
| Workspace (summary tab) | `artifacts/spine-mobile/app/(tabs)/index.tsx` |
| Connections tab | `artifacts/spine-mobile/app/(tabs)/connections.tsx` |
| Work tab (governed work and approvals) | `artifacts/spine-mobile/app/(tabs)/work.tsx` |
| Access tab (account, push alerts, devices) | `artifacts/spine-mobile/app/(tabs)/access.tsx` |
| Approval detail | `artifacts/spine-mobile/app/approval/[planId].tsx` |
| Connection detail | `artifacts/spine-mobile/app/connection/[id].tsx` |

## Main source folders

- `artifacts/spine-mobile/app` — Expo Router screens
- `artifacts/spine-mobile/lib/auth.tsx` — sign-in through Replit OIDC; stores the session token in SecureStore (native) or sessionStorage (web)
- `artifacts/spine-mobile/lib/notifications.ts` — push permission, Expo token registration, the `urgent-approvals` Android channel, and approval deep links

Environment values passed at dev time: `EXPO_PUBLIC_DOMAIN`, `EXPO_PUBLIC_REPL_ID`, `EXPO_PUBLIC_ISSUER_URL` (optional).

## How to run

```bash
pnpm --filter @workspace/spine-mobile run dev        # Expo dev server (needs workflow env)
pnpm --filter @workspace/spine-mobile run typecheck
pnpm --filter @workspace/spine-mobile run serve      # serve a built bundle
```

See [Push alerts and approvals](../architecture/push-alerts-and-approvals.md).
