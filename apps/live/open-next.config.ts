import { defineCloudflareConfig } from "@opennextjs/cloudflare"

// Minimal OpenNext config for Cloudflare Workers. Scoped entirely to
// apps/live — this file has no dependency on any backend package/service.
export default defineCloudflareConfig()
