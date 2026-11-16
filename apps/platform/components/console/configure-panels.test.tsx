// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CanonicalObjectRegistration } from "@spineworkspace/spine-schema";
import { RoutesPanel, SchemasPanel } from "./configure-panels";

const account: CanonicalObjectRegistration = {
  object_type: "Account",
  kind: "entity",
  description: "Commercial account anchor.",
  primary_domain: "Revenue",
  fields: [
    {
      name: "account_id",
      type: "string",
      required: true,
      description: "Account identifier",
    },
  ],
  related_kpis: [],
  related_signals: [],
  relationships: [
    {
      target_object: "Organization",
      relationship_type: "belongs_to",
      description: "Owning organization",
      fk_field: "organization_id",
    },
  ],
  applicable_field_groups: [],
};

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ scope: "scope-fixture", data: { state: "absent" } })
    )
  );
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("puts the schema catalogue on the console card and the panel title", async () => {
  await act(async () => {
    root.render(<SchemasPanel scope="scope-fixture" catalogue={[account]} />);
  });
  const nav = container.querySelector("nav");
  expect(nav?.className).toContain("rounded-lg");
  expect(nav?.className).toContain("bg-card");
  expect(nav?.className).not.toContain("bg-muted");
  const title = [...container.querySelectorAll("h3")].find((item) => item.textContent === "Account");
  expect(title?.className).toContain("text-sm");
  expect(title?.className).toContain("font-semibold");
  expect(title?.className).toContain("leading-6");
  expect(title?.className).not.toContain("text-base");
  const table = container.querySelector("table")?.closest("div");
  const frame = table?.parentElement;
  expect(frame?.className).toContain("rounded-lg");
  expect(frame?.className).toContain("bg-card");
  const disclosure = container.querySelector("details");
  expect(disclosure?.className).toContain("rounded-lg");
  expect(disclosure?.className).toContain("bg-card");
  expect(disclosure?.className).not.toContain("bg-muted");
  const key = container.querySelector("code");
  expect(key?.textContent).toBe("organization_id");
  expect(key?.className).toContain("text-sm");
  expect(key?.className).toContain("leading-6");
  expect(key?.className).not.toContain("text-xs");
});

it("puts a published route on the console card", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        scope: "scope-fixture",
        data: {
          contractVersion: "routes.v1",
          totalOperationCount: 1,
          operations: [
            {
              id: "route-home",
              service: "gateway",
              audience: "workspace",
              method: "GET",
              path: "/api/v1/home",
              summary: "Read the workspace home",
              description: null,
              stability: "stable",
              authentication: "session",
              tenantScoped: true,
              permissions: [],
              approval: null,
              sideEffects: "none",
              behavior: "read",
              success: { status: 200, schema: "Home" },
              errors: [],
              owner: "gateway",
              readback: "home",
              sdk: null,
            },
          ],
        },
      })
    )
  );
  await act(async () => {
    root.render(<RoutesPanel scope="scope-fixture" />);
  });
  await act(async () => {
    await Promise.resolve();
  });
  const route = container.querySelector("details");
  expect(route?.className).toContain("rounded-lg");
  expect(route?.className).toContain("bg-card");
  expect(route?.className).not.toContain("bg-muted");
  const method = route?.querySelector("span");
  expect(method?.textContent).toBe("GET");
  expect(method?.className).toContain("text-sm");
  expect(method?.className).toContain("leading-6");
  expect(method?.className).not.toContain("text-xs");
  const response = [...container.querySelectorAll("div")].find((node) =>
    [...node.children].some(
      (child) => child.tagName === "P" && child.textContent?.startsWith("Documented response:"),
    ),
  );
  expect(response?.className).toContain("rounded-md");
  expect(response?.className).toContain("border-border");
  expect(response?.className).toContain("bg-muted");
  expect(response?.className).toContain("p-3");
  expect(response?.className).not.toContain("bg-muted/50");
  expect(response?.className).not.toContain("bg-card");
});
