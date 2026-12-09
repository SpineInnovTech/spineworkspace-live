# Push alerts and approvals

[Back to index](../README.md)

## Governed approvals

Actions proposed by agents or the Twin become approval plans in the Govern service. Plan IDs look like `xpl_...`. The intended lifecycle is: Proposal → Freeze/Hash → Approval → Provider Write → Readback → Reconciliation → Canonical Promotion → Audit. The golden rule is "AI proposes, human approves".

On mobile:

1. The Work tab lists governed work and pending approvals (`GET /api/mobile/governed-work`).
2. The approval screen (`artifacts/spine-mobile/app/approval/[planId].tsx`) loads a read-only plan projection (`GET /api/mobile/governed-work/approvals/{planId}`): capability, risk, reversibility, plan hash, and effects.
3. The approver approves or rejects (`POST /api/mobile/governed-work/approvals/{planId}/{approve|reject}`). The API Server forwards the decision to the Gateway; it never executes anything itself.

## Push alerts

1. On the Access tab, the user allows notifications. `artifacts/spine-mobile/lib/notifications.ts` gets an Expo push token and registers it with `POST /api/mobile/push-tokens`, with a minimum risk of `high`, `medium`, or `all`.
2. Tokens are stored in `mobile_push_tokens`. `GET` lists the user's devices; `DELETE` removes one token (by `expoPushToken` query) or all of them.
3. The Gateway calls `POST /api/mobile/webhooks/gateway-approval` with `planId`, `risk`, `capabilityId`, and optional `targetUserIds`.
   - With `GATEWAY_WEBHOOK_SECRET` set, the caller must send the secret in `x-gateway-webhook-secret` or as a Bearer token (compared in constant time).
   - Without the secret, only a signed-in user may call it, and delivery is limited to that user's own devices.
4. The server keeps enabled tokens whose `minRisk` matches the alert risk (risk ranks: low 1, medium 2, high 3, critical 4; unknown risk counts as high) and sends them through Expo (`artifacts/api-server/src/lib/expoPush.ts`) in batches of 100.
5. Tokens Expo reports as `DeviceNotRegistered` are disabled (`enabled = false`); the other delivered tokens get `lastNotifiedAt` updated. The notification deep-links to `/approval/{planId}` (`spine-mobile://approval/{planId}`). Android uses the `urgent-approvals` channel.

## Planned

- Removing individual old devices from the Access tab, sending test alerts, and handling delayed Expo delivery receipts are tracked as separate tasks and are **planned**.
