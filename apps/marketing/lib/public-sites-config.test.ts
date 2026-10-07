import { describe, expect, it } from "vitest";

import { loadPublicSitesConfig } from "./public-sites-config";
import {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_SITE,
  SPINE_WORKSPACE_APEX,
} from "./public-site-urls";

describe("public-sites.yaml", () => {
  it("loads prod spine_workspace and innovlabs URLs", () => {
    const config = loadPublicSitesConfig();
    expect(config.environments.prod.spine_workspace.apex).toBe("https://spineworkspace.com");
    expect(config.environments.prod.spine_innovlabs.public_url).toBe(
      "https://spineinnovlabs.spineworkspace.com",
    );
    expect(config.environments.prod.spine_innovlabs.canonical_url).toBe("https://spineinnovlabs.com");
  });

  it("exports constants aligned with config/public-sites.yaml", () => {
    expect(SPINE_WORKSPACE_APEX).toBe("https://spineworkspace.com");
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovlabs.spineworkspace.com");
    expect(AUTH_ORIGIN).toBe("https://auth.spineworkspace.com");
  });
});
