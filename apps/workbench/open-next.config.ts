import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// One Workbench runtime; the request host selects the domain. No ISR persistence or database bootstrap.
export default defineCloudflareConfig({});
