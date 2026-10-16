import { describe, expect, it } from "vitest";

import { loadPublicSitesConfig } from "./public-sites-config";
import { resolvedPublicSites } from "./resolve-public-site-urls";
import {
    AUTH_ORIGIN,
    SPINE_INNOVLABS_SITE,
    SPINE_WORKSPACE_APEX,
} from "./runtime-url-bindings";

describe("public-sites.yaml (compiler / Node tests only)", () => {
  it("loads prod spine_workspace and innovtech URLs from YAML", () => {
    const config = loadPublicSitesConfig();
    expect(config.environments.prod.spine_workspace.apex).toBe("https://spineworkspace.com");
    expect(config.environments.prod.spine_innovtech.public_url).toBe(
      "https://spineinnovtech.spineworkspace.com",
    );
    expect(config.environments.prod.spine_innovtech.canonical_url).toBe("https://spineinnovtech.com");
  });

  it("url_rules resolve prod innovtech public_url when cutover flag is false", () => {
    const config = loadPublicSitesConfig();
    const slice = resolvedPublicSites(config, "prod");
    // Output field name kept stable (Approach A); value is the InnovTech host.
    expect(slice.resolved.spine_innovlabs_site).toBe("https://spineinnovtech.spineworkspace.com");
    expect(slice.resolved.spine_workspace_apex).toBe("https://spineworkspace.com");
  });
});

describe("runtime-url-bindings (Edge / middleware)", () => {
  it("defaults match prod SSOT when env is unset", () => {
    expect(SPINE_WORKSPACE_APEX).toBe("https://spineworkspace.com");
    // Export name kept stable (Approach A); default value is the InnovTech host.
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovtech.spineworkspace.com");
    expect(AUTH_ORIGIN).toBe("https://auth.spineworkspace.com");
  });
});
