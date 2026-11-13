// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CanonicalObjectRegistration } from "@spineworkspace/spine-schema";
import { SchemasPanel } from "./configure-panels";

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
  relationships: [],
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
});
