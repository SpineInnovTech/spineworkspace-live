// OpenNext for Cloudflare — adapter config for running apps/marketing as a
// Worker. See wrangler.jsonc (env.test → spineworkspace-marketing-test,
// env.prod → spineworkspace-marketing). The marketing site is mostly static;
// no incremental cache binding needed.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
