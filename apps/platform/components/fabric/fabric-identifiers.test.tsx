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
import { FabricFrame } from "./fabric-frame";
import { FabricLayers } from "./fabric-layers";
import { FabricLenses } from "./fabric-lenses";
import { FabricManifestInventory } from "./fabric-manifest-inventory";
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

it("uses the console card radius for an empty fabric lane", async () => {
  const empty = { ...artifact, layers: [], effectiveSections: [], deploymentVarNames: [], manifests: [] };
  await act(async () => {
    root.render(
      createElement(
        "div",
        null,
        createElement(FabricLayers, { artifact: empty }),
        createElement(FabricVariables, { artifact: empty }),
        createElement(FabricLenses, { artifact: empty }),
        createElement(FabricChecks, { artifact: empty }),
        createElement(FabricManifestInventory, { manifests: [] }),
      ),
    );
  });

  const notes = [...container.querySelectorAll("p")].filter((node) =>
    /No layers|no effective sections|no deployment variables|No lenses|No equivalence|No capability manifests|no manifests/i.test(
      node.textContent ?? "",
    ),
  );
  expect(notes.map((node) => node.textContent)).toEqual([
    "No layers were recorded for this lane.",
    "This lane compiled no effective sections.",
    "This lane generates no deployment variables.",
    "No lenses are compiled for this lane.",
    "No equivalence comparisons were recorded for this lane.",
    "No capability manifests were compiled for this lane.",
    "The compiler loaded no manifests for this lane.",
  ]);
  for (const note of notes) {
    expect(note.className).toContain("rounded-lg");
    expect(note.className).toContain("border-dashed");
    expect(note.className).toContain("bg-card");
    expect(note.className).toContain("px-4");
    expect(note.className).not.toContain("rounded-md");
  }
});
