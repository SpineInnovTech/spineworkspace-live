// OpenNext for Cloudflare — adapter config for running apps/web as a Worker.
// See wrangler.jsonc (env.test → spineworkspace-web-test). No incremental
// cache binding yet: the shell is dynamic (session-gated) and the test lane
// does not need ISR persistence.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
