// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AgenticRead } from "./agentic-read";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("shows sign-in required when the Agentic Home API refuses the call", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ error: "sign_in_required" }), { status: 401 })),
  );
  await act(async () => {
    root.render(<AgenticRead path="/api/v1/agents" sections={[{ key: "agents", label: "Registry" }]} />);
  });
  await act(async () => {
    await Promise.resolve();
  });
  expect(container.textContent).toContain("Sign-in required");
  expect(container.textContent).not.toMatch(/Northwind|Priya|Contoso/);
});

it("lists only names the API returned", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response(JSON.stringify({ agents: [{ id: "agent-ops", name: "Ops Agent" }] }), { status: 200 }),
    ),
  );
  await act(async () => {
    root.render(<AgenticRead path="/api/v1/agents" sections={[{ key: "agents", label: "Registry" }]} />);
  });
  await act(async () => {
    await Promise.resolve();
  });
  expect(container.textContent).toContain("Ops Agent");
  expect(container.textContent).not.toContain("Record 2");
});
