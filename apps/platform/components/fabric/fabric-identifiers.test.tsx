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

import { FabricFrame } from "./fabric-frame";
import { FabricLayers } from "./fabric-layers";
import { FabricVariables } from "./fabric-variables";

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
  manifests: [],
  lenses: {},
  deploymentVarNames: ["DATABASE_URL"],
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

it("uses the 14px console line for compiled section and variable names", async () => {
  await act(async () => {
    root.render(
      createElement(
        "div",
        null,
        createElement(FabricLayers, { artifact }),
        createElement(FabricVariables, { artifact }),
      ),
    );
  });

  const section = [...container.querySelectorAll("li")].find((node) => node.textContent === "routes");
  const variable = [...container.querySelectorAll("li")].find((node) => node.textContent === "DATABASE_URL");
  const step = [...container.querySelectorAll("span")].find((node) => node.textContent === "1");

  expect(section?.className).toContain("text-sm");
  expect(section?.className).toContain("leading-6");
  expect(section?.className).toContain("font-mono");
  expect(section?.className).not.toContain("text-[11px]");
  expect(variable?.className).toContain("text-sm");
  expect(variable?.className).not.toContain("text-[11px]");
  expect(step?.className).toContain("text-[11px]");
});

it("uses the console body for the compiled-lane status sentence", async () => {
  await act(async () => {
    root.render(
      createElement(FabricFrame, {
        model: { state: "ready", lane: "dev", availableLanes: ["dev"], artifact },
        path: "/platform/configuration-fabric",
        children: () => createElement("p", null, "lane ready"),
      }),
    );
  });

  const status = [...container.querySelectorAll("p")].find((node) =>
    node.textContent?.includes("Equivalence not evaluated"),
  );
  expect(status?.className).toContain("text-sm");
  expect(status?.className).toContain("leading-6");
  expect(status?.className).not.toContain("text-[11px]");
  expect(status?.className).not.toContain("text-xs");
});
