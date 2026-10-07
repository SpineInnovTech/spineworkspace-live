import { describe, expect, it } from "vitest";

import { loadPublicSitesConfig } from "./public-sites-config";
import { resolvedPublicSites } from "./resolve-public-site-urls";
import {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_SITE,
  SPINE_WORKSPACE_APEX,
} from "./runtime-url-bindings";

describe("public-sites.yaml (compiler / Node tests only)", () => {
  it("loads prod spine_workspace and innovlabs URLs from YAML", () => {
    const config = loadPublicSitesConfig();
    expect(config.environments.prod.spine_workspace.apex).toBe("https://spineworkspace.com");
    expect(config.environments.prod.spine_innovlabs.public_url).toBe(
      "https://spineinnovlabs.spineworkspace.com",
    );
    expect(config.environments.prod.spine_innovlabs.canonical_url).toBe("https://spineinnovlabs.com");
  });

  it("url_rules resolve prod innovlabs public_url when cutover flag is false", () => {
    const config = loadPublicSitesConfig();
    const slice = resolvedPublicSites(config, "prod");
    expect(slice.resolved.spine_innovlabs_site).toBe("https://spineinnovlabs.spineworkspace.com");
    expect(slice.resolved.spine_workspace_apex).toBe("https://spineworkspace.com");
  });
});

describe("runtime-url-bindings (Edge / middleware)", () => {
  it("defaults match prod SSOT when env is unset", () => {
    expect(SPINE_WORKSPACE_APEX).toBe("https://spineworkspace.com");
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovlabs.spineworkspace.com");
    expect(AUTH_ORIGIN).toBe("https://auth.spineworkspace.com");
  });
});
