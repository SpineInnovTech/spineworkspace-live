import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Session-gated Console; no ISR persistence or database bootstrap at deployment.
export default defineCloudflareConfig({});
