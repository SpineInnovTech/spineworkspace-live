# Managed connector provision — 2026-11-13

The platform provisions 100 connectors on the managed-provider plane. Credentials stay with that plane. HubSpot is not in the generic set.

## What was checked

- `pnpm --filter @spineworkspace/connectors exec vitest run src/registry.test.ts` — 9 passed. The eligible OAuth set, excluding HubSpot, is exactly the 100 provisioned ids.
- `pnpm --filter @spineworkspace/gateway exec vitest run src/managed-provider-connections.test.ts` — 18 passed. GitHub remains the ready fixture. Unknown, HubSpot, and OpenAI authorize requests stay rejected. The first seven eligible providers still authorize under the concurrency bound.
- `pnpm --filter @spineworkspace/platform exec vitest run lib/managed-connectors.test.ts components/network/network-catalog.test.tsx` — 3 passed. The Connect surface renders “100 connectors” and “100 managed”, including Salesforce and Microsoft 365.
- YAML parse of `infrastructure/config/connectors/catalog.yaml` — 116 unique connector ids, header `total_connectors: 116`, 53 new rows marked `connection_plane: managed` and `status: beta`.
- `pnpm --filter @spineworkspace/connector exec vitest run src/routes/managed-provider.test.ts` — 14 passed. A catalog request for `onedrive` selects the configured `one-drive` OAuth integration.

## What this does not prove

- No managed-provider account was authorized. Cards are not connected.
- The transitional YAML seed was not applied to Neon or D1.
- The signed-in Connector Marketplace page was not opened in a browser. That page reads the gateway catalog for the current viewer. The Connect surface covered here is the platform network catalog component.
- The workbench discovery list remains the separate 63-app scope.
