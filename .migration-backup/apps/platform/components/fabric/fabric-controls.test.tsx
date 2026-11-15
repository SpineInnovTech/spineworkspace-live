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
import { FabricManifestInventory } from "./fabric-manifest-inventory";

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
  manifests: [
    { kind: "route", id: "home" },
    { kind: "policy", id: "access" },
  ],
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

it("uses console buttons for manifest kind filters", async () => {
  await act(async () => {
    root.render(createElement(FabricManifestInventory, { manifests: artifact.manifests }));
  });

  const filters = [...container.querySelectorAll("button")];
  expect(filters.map((button) => button.textContent)).toEqual(["All kinds", "policy1", "route1"]);
  for (const button of filters) {
    expect(button.className).toContain("rounded-md");
    expect(button.className).not.toContain("rounded-full");
  }
  expect(filters[0]?.getAttribute("aria-pressed")).toBe("true");
  expect(container.innerHTML).toContain("text-[11px]");
  expect(container.innerHTML).not.toContain("text-[10px]");

  await act(async () => {
    filters.find((button) => button.textContent === "route1")?.click();
  });
  expect(container.textContent).toContain("home");
  expect(container.textContent).not.toContain("access");
  const list = container.querySelector("ul");
  expect(list?.className).toContain("rounded-lg");
  expect(list?.className).toContain("bg-card");
  expect(list?.className).not.toContain("bg-muted");
});

it("uses console buttons for compiled lane switches", async () => {
  await act(async () => {
    root.render(
      createElement(
        "div",
        null,
        createElement(FabricFrame, {
          model: { state: "ready", lane: "dev", availableLanes: ["dev", "prod"], artifact },
          path: "/platform/configuration-fabric",
          children: () => createElement("p", null, "lane ready"),
        }),
        createElement(FabricFrame, {
          model: {
            state: "unavailable",
            notice: "The compiler has no artifact for this lane.",
            availableLanes: ["dev"],
          },
          path: "/platform/configuration-fabric",
          children: () => null,
        }),
      ),
    );
  });

  const links = [...container.querySelectorAll("a")];
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/platform/configuration-fabric?lane=dev",
    "/platform/configuration-fabric?lane=prod",
    "/platform/configuration-fabric?lane=dev",
  ]);
  for (const link of links) {
    expect(link.className).toContain("rounded-md");
    expect(link.className).not.toContain("rounded-full");
  }
  expect(links[0]?.getAttribute("aria-current")).toBe("true");
});
