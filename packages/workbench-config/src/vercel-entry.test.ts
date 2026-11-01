import { describe, expect, it } from "vitest";
import { isVercelDeploymentHostname } from "./vercel-entry";
import { parseEntryHostname } from "./entry-hosts";

describe("deployment-owned preview hosts", () => {
  const env = { VERCEL: "1", VERCEL_URL: "spine-build-123.vercel.app", VERCEL_BRANCH_URL: "spine-git-feature.vercel.app" };
  it("accepts only configured platform hosts while leaving shared production grammar unchanged", () => {
    expect(isVercelDeploymentHostname(env.VERCEL_URL, env)).toBe(true);
    expect(isVercelDeploymentHostname(env.VERCEL_BRANCH_URL, env)).toBe(true);
    expect(parseEntryHostname(env.VERCEL_URL).kind).toBe("invalid");
    for (const host of ["other.vercel.app", "spine-build-123.vercel.app.attacker.example", "attacker.example", "https://spine-build-123.vercel.app", "spine-build-123.vercel.app/path"]) {
      expect(isVercelDeploymentHostname(host, env)).toBe(false);
    }
  });
  it("requires Vercel runtime or the explicit local flag and rejects wildcard configuration", () => {
    expect(isVercelDeploymentHostname(env.VERCEL_URL, { VERCEL_URL: env.VERCEL_URL })).toBe(false);
    expect(isVercelDeploymentHostname(env.VERCEL_URL, { SPINE_VERCEL_SERVICES: "1", VERCEL_URL: env.VERCEL_URL })).toBe(true);
    expect(isVercelDeploymentHostname("other.vercel.app", { VERCEL: "1", VERCEL_URL: "*.vercel.app" })).toBe(false);
  });
});
