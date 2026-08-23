import { describe, expect, it } from "vitest";
import {
  ACCELERATOR_CONNECTOR_CATALOG_GAPS,
  ACCELERATOR_CONNECTOR_ALIASES,
  ACCELERATOR_SYNC_REGISTRY,
  AcceleratorRegistry,
  assertNoUnresolvedAcceleratorDependencies,
  registry,
  resolveAcceleratorDependency,
} from "./index";
import type { AcceleratorManifest } from "./types";

describe("accelerator registries", () => {
  it("registers 24 unique validated product accelerator manifests", () => {
    const manifests = registry.list();
    expect(manifests).toHaveLength(24);
    expect(new Set(manifests.map((manifest) => manifest.id)).size).toBe(manifests.length);
  });

  it("rejects duplicate manifest ids", () => {
    const localRegistry = new AcceleratorRegistry();
    const manifest: AcceleratorManifest = {
      id: "test-accelerator",
      name: "Test Accelerator",
      version: "1.0.0",
      type: "intelligence",
      description: "Used to verify duplicate registration protection",
      tools_supported: [],
    };

    localRegistry.register(manifest);
    expect(() => localRegistry.register(manifest)).toThrow(/already registered/);
  });

  it("keeps every sync registry key, manifest id, and scope id aligned", () => {
    expect(Object.keys(ACCELERATOR_SYNC_REGISTRY)).toHaveLength(5);
    for (const [key, manifest] of Object.entries(ACCELERATOR_SYNC_REGISTRY)) {
      expect(manifest.id).toBe(key);
      expect(manifest.syncScope.acceleratorId).toBe(key);
    }
  });

  it("classifies every declared tool dependency without silently claiming gaps", () => {
    const manifests = [...registry.list(), ...Object.values(ACCELERATOR_SYNC_REGISTRY)];
    expect(() => assertNoUnresolvedAcceleratorDependencies(manifests)).not.toThrow();

    expect(resolveAcceleratorDependency("drive")).toEqual(
      expect.objectContaining({
        kind: "connector_alias",
        canonicalConnectorId: "google-drive",
      })
    );
    expect(resolveAcceleratorDependency("docusign").kind).toBe("catalog_gap");
    expect(ACCELERATOR_CONNECTOR_CATALOG_GAPS.has("docusign")).toBe(true);
    for (const [alias, canonicalConnectorId] of Object.entries(
      ACCELERATOR_CONNECTOR_ALIASES
    )) {
      expect(resolveAcceleratorDependency(alias)).toEqual(
        expect.objectContaining({ kind: "connector_alias", canonicalConnectorId })
      );
    }
  });
});
