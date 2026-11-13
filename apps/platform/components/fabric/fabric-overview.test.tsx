// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: { href: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) =>
    createElement("a", { href, ...props }, children),
}));

import { FabricChecks } from "./fabric-checks";
import { FabricOverview } from "./fabric-overview";

const artifact: FabricLaneArtifact = {
  environment: "test",
  provenance: {
    envConfigSha: "abc",
    hostDiscoverySha: "def",
    effectiveConfigSha: "1234567890abcdef",
    compilerVersion: "fabric-1",
    environment: "test",
    layers: ["base"],
    sourceDefinitions: [],
  },
  layers: ["base"],
  manifests: [{ kind: "route", id: "home" }],
  lenses: {},
  deploymentVarNames: [],
  effectiveSections: ["routes"],
  bootstrap: {},
  equivalence: { result: "NOT_EVALUATED", comparisons: [] },
  capabilityParity: { result: "PASS", registryPath: "registry", rows: [] },
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

it("gives fabric overview and check cards the console shadow", async () => {
  await act(async () => {
    root.render(
      createElement(
        "div",
        null,
        createElement(FabricOverview, { artifact, lane: "test" }),
        createElement(FabricChecks, { artifact }),
      ),
    );
  });

  const cards = [...container.querySelectorAll("div, a, section")].filter((node) =>
    node.className.includes("shadow-sm"),
  );
  expect(cards.length).toBeGreaterThanOrEqual(4);
  expect(container.textContent).toContain("Layers");
  const lane = [...container.querySelectorAll("p")].find((node) => node.textContent === "Lane");
  expect(lane?.className).toContain("tracking-[0.16em]");
  expect(lane?.className).toContain("text-[11px]");
  expect(container.textContent).toContain("Gateway / web equivalence");
});

it("puts equivalence and parity rows on the console card", async () => {
  const compared = {
    ...artifact,
    equivalence: {
      result: "PASS" as const,
      comparisons: [
        {
          key: "routes.home",
          compiled: "home",
          runtimeAuthority: "home",
          authoritySource: "gateway",
          equal: true,
        },
      ],
    },
    capabilityParity: {
      result: "PASS" as const,
      registryPath: "registry",
      rows: [
        {
          capabilityId: "crm.account.read",
          inBootstrapFabric: true,
          inLegacyRegistry: true,
          equal: true,
        },
      ],
    },
  };
  await act(async () => {
    root.render(createElement(FabricChecks, { artifact: compared }));
  });
  const lists = [...container.querySelectorAll("ul")];
  expect(lists).toHaveLength(2);
  for (const list of lists) {
    expect(list.className).toContain("rounded-lg");
    expect(list.className).toContain("bg-card");
    expect(list.className).not.toContain("bg-muted");
  }
  expect(container.textContent).toContain("routes.home");
  expect(container.textContent).toContain("crm.account.read");
});
