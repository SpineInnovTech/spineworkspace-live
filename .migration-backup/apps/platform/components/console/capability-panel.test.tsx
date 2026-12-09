// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { EcosystemEvidence } from "@/lib/console-evidence";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import { CapabilityPanel } from "./capability-panel";

let root: Root;
let container: HTMLDivElement;
let data: EcosystemEvidence;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  data = {
    version: "connected-ecosystem-evidence.v1",
    generatedAt: "2026-11-10T12:00:00Z",
    activation: { source: "tenant_spine_config", configVersion: "fixture", routeCount: 1 },
    routes: [
      {
        capabilityId: "hubspot.company.update",
        provider: "hubspot",
        contribution: "Review customer changes",
        capabilities: [],
        path: ["Govern", "Connector"],
        health: { state: "connected", source: "tenant_integration_registry" },
      },
    ],
    integrations: [
      {
        provider: "hubspot",
        activatedCapabilityIds: ["hubspot.company.update"],
        health: "connected",
      },
    ],
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ scope: "fixture-scope", data }))
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(mode: "assets" | "capabilities" | "network" = "assets", initialSearch = "") {
  await act(async () =>
    root.render(
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <CapabilityPanel scope="fixture-scope" mode={mode} initialSearch={initialSearch} />
      </SWRConfig>
    )
  );
}
async function search(value: string) {
  const input = container.querySelector("input")!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

it("offers a visible asset empty state when only route contribution text matches", async () => {
  await render();
  await search("customer changes");
  const metric = [...container.querySelectorAll("p")].find((item) => item.textContent === "Activated routes");
  expect(metric?.className).toContain("tracking-[0.16em]");
  const detail = metric?.parentElement?.querySelectorAll("p")[2];
  expect(detail?.textContent).toBe("Routes in the runtime activation manifest");
  expect(detail?.className).toContain("text-sm");
  expect(detail?.className).toContain("leading-6");
  expect(container.querySelectorAll("article")).toHaveLength(0);
  expect(container.textContent).toContain("No connector assets match this search.");
});
it("does not show a capability empty state for a matching asset without a matching route", async () => {
  data.integrations = [
    ...data.integrations,
    {
      provider: "github",
      activatedCapabilityIds: ["github.issue.read"],
      health: "active",
    },
  ];
  await render();
  await search("github");
  expect(container.querySelectorAll("article")).toHaveLength(1);
  expect(container.querySelector("article")?.className).toContain("rounded-lg");
  expect(container.querySelector("article")?.className).toContain("shadow-sm");
  expect(container.textContent).not.toContain("match this search");
});
it("reports empty connector assets separately from existing activated routes", async () => {
  data.integrations = [];
  await render();
  expect(container.textContent).toContain("No activated connector assets are reported.");
});
it("retains a capability search empty state", async () => {
  await render("capabilities");
  await search("no match");
  expect(container.textContent).toContain("No capabilities match this search.");
});
it("matches a linked capability exactly without passing it into the owner read", async () => {
  data.routes = [
    ...data.routes,
    { ...data.routes[0], capabilityId: "hubspot.company.update.batch", provider: "hubspot" },
  ];
  await render("capabilities", "hubspot.company.update");
  expect(container.querySelector("input")?.value).toBe("hubspot.company.update");
  expect(container.querySelector("article h3")?.textContent).toBe("hubspot.company.update");
  expect(container.querySelectorAll("article")).toHaveLength(1);
  expect(vi.mocked(fetch).mock.calls[0]?.[0]).not.toContain("hubspot.company.update");
  await search("");
  expect(container.querySelectorAll("article")).toHaveLength(2);
});
it("distinguishes no route for a linked capability from a failed owner read", async () => {
  await render("capabilities", "hubspot.company");
  expect(container.querySelectorAll("article")).toHaveLength(0);
  expect(container.textContent).toContain("No activated route is reported for hubspot.company in this workspace.");
});
it.each(["capabilities", "network"] as const)(
  "keeps a single general Twin link, separate from %s route records",
  async (mode) => {
    await render(mode);
    const links = [...container.querySelectorAll("a")].filter((link) =>
      link.textContent?.includes("Twin")
    );
    expect(links.map((link) => link.getAttribute("href"))).toEqual([TWIN_HOME_ROUTE]);
    expect(container.querySelector(`article a[href="${TWIN_HOME_ROUTE}"]`)).toBeNull();
    if (mode === "capabilities") {
      const provider = [...container.querySelectorAll("p")].find((item) => item.textContent === "hubspot");
      expect(provider?.className).toContain("tracking-[0.16em]");
      const title = [...container.querySelectorAll("h3")].find((item) => item.textContent === "hubspot.company.update");
      expect(title?.className).toContain("text-sm");
      expect(title?.className).toContain("font-semibold");
      expect(title?.className).toContain("leading-6");
      expect(container.querySelector("article")?.className).toContain("bg-card");
      expect(container.querySelector("article")?.className).toContain("shadow-sm");
    }
  }
);
