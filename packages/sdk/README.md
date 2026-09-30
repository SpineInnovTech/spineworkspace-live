# @spineworkspace/sdk

The supported client for an SpineWorkspace Workbench, mobile app, or partner
frontend. It connects only to the Gateway. Internal services, provider URLs,
credentials, and tenant identity are never exposed to the caller.

```ts
import { createPlatformClient } from "@spineworkspace/sdk";

const platform = createPlatformClient({
  baseUrl: "https://gateway.spineworkspace.com",
  getAccessToken: () => clerk.session?.getToken() ?? null,
});

const manifest = await platform.capability.resolve();
const plan = await platform.capability.prepare("slack.message.send", {
  channel: "#revenue",
  text: "Renewal review is ready.",
});

// Call only after a user has reviewed and explicitly approved the plan.
await platform.capability.approve(plan.plan.id);
```

The flow is deliberately governed: resolve a server-owned manifest, prepare an
immutable plan in the active work context, then explicitly approve it. The SDK
does not expose direct provider execution.
