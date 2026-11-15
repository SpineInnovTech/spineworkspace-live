// Test-only runtime seam. Worker source is typechecked by its owning projects;
// the declaration keeps Cloudflare globals out of the Next/DOM type universe.
import { configurationLifecycleFixture } from "../../../../../../services/tenants/src/workspace-configuration-lifecycle.fixture.ts";
import { handleConfigurationLifecycleGateway } from "../../../../../../services/gateway/src/configuration-lifecycle.ts";
import { TEST_ASSERTION_SECRET } from "../../../../../../services/tenants/src/test-harness.ts";

export function createConfigurationOwnerFixture() {
  const fixture = configurationLifecycleFixture();
  return {
    raw: fixture.raw,
    close: () => fixture.close(),
    dispatch: request => handleConfigurationLifecycleGateway(request, {
      tenantId: "tenant-a", workspaceId: "workspace-a", actorId: "user-a",
      membershipRole: "admin", productSessionVerified: true,
    }, { assertionSecret: TEST_ASSERTION_SECRET, tenants: { fetch: async next => fixture.app.fetch(next, fixture.env) } }),
  };
}
