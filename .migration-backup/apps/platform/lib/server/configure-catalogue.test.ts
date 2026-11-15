import { describe, expect, it, vi } from "vitest";
import artifact from "@/lib/generated/effective-config.json";
import { readFabricArtifact } from "@/lib/fabric-artifact";

vi.mock("server-only", () => ({}));
import { compiledPolicyCatalogue } from "./configure-catalogue";

describe("compiled policy client projection", () => {
  it("projects the real artifact definitions without exposing bootstrap or deployment metadata", () => {
    const model = compiledPolicyCatalogue(readFabricArtifact(artifact, "test"));
    expect(model.state).toBe("ready");
    if (model.state !== "ready") throw new Error("Expected the committed test artifact");
    expect(model.policies.find((policy) => policy.id === "crm-read")).toMatchObject({
      capabilityRefs: ["crm.account.read"],
    });
    expect(Object.keys(model).sort()).toEqual([
      "compilerVersion",
      "effectiveConfigSha",
      "envConfigSha",
      "lane",
      "policies",
      "state",
    ]);
    expect(JSON.stringify(model)).not.toMatch(
      /bootstrap|deploymentVarNames|registryPath|hostTemplate/
    );
  });
  it("does not pass an unavailable artifact's internal notice to the browser", () => {
    expect(
      compiledPolicyCatalogue({
        state: "unavailable",
        availableLanes: ["test"],
        notice: "internal details",
      })
    ).toEqual({ state: "unavailable", availableLanes: ["test"] });
  });
});
