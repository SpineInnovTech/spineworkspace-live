/**
 * Static conformance — source-level invariants. Runs without network.
 * These are the checks that would have caught the 2026-09-08 routing incident.
 */
import { describe, expect, it } from "vitest";
import { describeFailure } from "./invariants";
import { FILES, readIfPresent, stripComments } from "./lib/sources";

const router = readIfPresent(FILES.router);
const catalog = readIfPresent(FILES.catalog);

const withRouter = router ? describe : describe.skip;
const withCatalog = catalog ? describe : describe.skip;

withRouter("INV-02 · routing fails closed", () => {
  it("does not substitute an auto/* combo when the capability floor is unmet", () => {
    const src = stripComments(router!);
    const substitutes = /candidates\.length\s*===\s*0[\s\S]{0,400}?["'`]auto\//.test(src);
    expect(
      substitutes,
      describeFailure(
        "FAIL_CLOSED",
        "router.ts returns an OmniRoute auto/* combo when no candidate meets the required capabilities. " +
          "An unmet floor must return an error or queue for human decision, never a lower-capability route.",
      ),
    ).toBe(false);
  });

  it("reports whether the floor was actually satisfied", () => {
    const src = stripComments(router!);
    const declares = /satisfied|floorMet|unmetCapabilities|degraded/.test(src);
    expect(
      declares,
      describeFailure(
        "FAIL_CLOSED",
        "RouteResult echoes `required` without any field stating whether those requirements were met. " +
          "A caller cannot distinguish a satisfied contract from an abandoned one.",
      ),
    ).toBe(true);
  });
});

withRouter("INV-03 · unknown capability excludes", () => {
  it("does not admit models with empty capability metadata", () => {
    const src = stripComments(router!);
    const failsOpen = /capabilities\.size\s*>\s*0\s*&&/.test(src);
    expect(
      failsOpen,
      describeFailure(
        "UNKNOWN_EXCLUDED",
        "the candidate filter is guarded by `model.capabilities.size > 0 &&`, so a model with no known " +
          "capabilities bypasses the floor entirely and remains eligible — including for risk: critical work.",
      ),
    ).toBe(false);
  });
});

withRouter("INV-08 · one router", () => {
  it("emits a route profile rather than selecting a concrete model", () => {
    const src = stripComments(router!);
    const emitsProfile = /routeProfile|route_profile/.test(src);
    expect(
      emitsProfile,
      describeFailure(
        "SINGLE_ROUTER",
        "RouteResult carries `modelId` (a concrete provider/model) and no route profile. That makes the " +
          "Capability Fabric a second model router stacked above OmniRoute, which the canon forbids. " +
          "It should emit one of the canonical route profiles plus required capabilities.",
      ),
    ).toBe(true);
  });
});

describe("INV-06 · resolution errors are not swallowed", () => {
  for (const [label, src] of [
    ["router.ts", router],
    ["catalog.ts", catalog],
  ] as const) {
    it.skipIf(!src)(`${label} has no empty catch block`, () => {
      const clean = stripComments(src!);
      const bare = clean.match(/catch\s*(\([^)]*\))?\s*\{\s*\}/g) ?? [];
      expect(
        bare.length,
        describeFailure(
          "NO_SILENT_ERROR",
          `${label} contains ${bare.length} empty catch block(s). A swallowed catalog or capability error ` +
            "becomes a silent fallback, which is how ungrounded routing reaches production undetected.",
        ),
      ).toBe(0);
    });
  }
});

withCatalog("INV-06 · catalog is parsed in its real shape", () => {
  it("does not iterate the models.dev payload as an array", () => {
    const src = stripComments(catalog!);
    // models.dev/api.json is an object keyed by provider, each with a nested `models` object.
    const iteratesAsArray = /Record<string,\s*unknown>\[\][\s\S]{0,200}?for\s*\(\s*const\s+\w+\s+of\s+data/.test(src);
    expect(
      iteratesAsArray,
      describeFailure(
        "NO_SILENT_ERROR",
        "catalog.ts casts the models.dev response to an array and iterates it with for...of. The endpoint " +
          "returns an object keyed by provider (213 providers / 7,555 models), so this throws on every call, " +
          "leaving the catalog permanently empty and every request on the fallback path.",
      ),
    ).toBe(false);
  });

  it("uses declared capability fields rather than inferring them from model names", () => {
    const src = stripComments(catalog!);
    const usesDeclared = /\btool_call\b/.test(src) && /\bstructured_output\b/.test(src);
    expect(
      usesDeclared,
      describeFailure(
        "UNKNOWN_EXCLUDED",
        "capabilities are inferred by regex over model ids. models.dev declares tool_call, reasoning, " +
          "structured_output, attachment, modalities and limit.context directly — inference here both " +
          "over-admits (a name match grants general_reasoning) and under-admits (no id contains 'json').",
      ),
    ).toBe(true);
  });

  it("uses the declared context limit rather than a regex over the model name", () => {
    const src = stripComments(catalog!);
    const parsesLimit = /limit[\s\S]{0,40}context|context_length/.test(src);
    const regexesContext = /long_context:\s*\[\/\(\d/.test(src);
    expect(
      parsesLimit && !regexesContext,
      describeFailure(
        "UNKNOWN_EXCLUDED",
        "long_context is matched by a regex against the model name while the real context window is " +
          "available and already parsed but never used in selection.",
      ),
    ).toBe(true);
  });
});
