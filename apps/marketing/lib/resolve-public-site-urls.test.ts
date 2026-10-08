import { describe, expect, it } from "vitest";

import type { PublicSitesConfig } from "./public-sites-config";
import { loadPublicSitesConfig } from "./public-sites-config";
import { resolveFlags, resolveUrlRule, resolvedPublicSites } from "./resolve-public-site-urls";

describe("resolve-public-site-urls", () => {
  const config = loadPublicSitesConfig();

  it("prod uses public_url when innovlabs_canonical_live is false", () => {
    const flags = resolveFlags(config.flags, { CANONICAL_REDIRECTS_ENABLED: "false" });
    expect(flags.innovlabs_canonical_live).toBe(false);
    expect(resolveUrlRule("spine_innovlabs_site", config, "prod", flags)).toBe(
      "https://spineinnovlabs.spineworkspace.com",
    );
  });

  it("prod uses canonical_url when CANONICAL_REDIRECTS_ENABLED is true", () => {
    const flags = resolveFlags(config.flags, { CANONICAL_REDIRECTS_ENABLED: "true" });
    expect(resolveUrlRule("spine_innovlabs_site", config, "prod", flags)).toBe(
      "https://spineinnovlabs.com",
    );
  });

  it("dev innovlabs host comes from dev environment slice", () => {
    const flags = resolveFlags(config.flags, {});
    expect(resolveUrlRule("spine_innovlabs_site", config, "dev", flags)).toBe(
      "https://spineinnovlabs-marketing-dev.workers.dev",
    );
  });

  it("resolvedPublicSites wires workspace apex/auth for prod", () => {
    const slice = resolvedPublicSites(config, "prod");
    expect(slice.resolved.spine_workspace_apex).toBe("https://spineworkspace.com");
    expect(slice.resolved.spine_workspace_auth).toBe("https://auth.spineworkspace.com");
  });

  it("requires a terminal else on url_rules", () => {
    const broken: PublicSitesConfig = {
      version: 1,
      environments: config.environments,
      url_rules: {
        broken_rule: [{ if: { env: "nope" }, then: "https://example.com" }],
      },
    };
    expect(() => resolveUrlRule("broken_rule", broken, "prod", {})).toThrow(/did not match/);
  });
});
