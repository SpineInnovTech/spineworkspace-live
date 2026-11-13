// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PlatformEnvironmentPicker } from "./platform-environment-picker";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("puts resolved deployment URLs on the console card", async () => {
  await act(async () => {
    root.render(
      <PlatformEnvironmentPicker
        activeSpineEnv="dev"
        entries={[
          {
            spine_env: "dev",
            label: "Development",
            deployment: "preview",
            public_sites_env: "preview",
          },
        ]}
        resolvedUrls={{ gateway_url: "https://gateway.example.test" }}
      />
    );
  });
  const tile = [...container.querySelectorAll("div")].find(
    (node) =>
      node.className.includes("bg-card") &&
      node.textContent?.includes("https://gateway.example.test")
  );
  expect(tile?.className).toContain("rounded-lg");
  expect(tile?.className).toContain("bg-card");
  expect(tile?.className).toContain("p-4");
  expect(tile?.className).not.toContain("bg-muted");
  const lane = [...container.querySelectorAll("td")].find((node) => node.textContent === "dev");
  expect(lane?.className).toContain("font-mono");
  expect(lane?.className).toContain("text-sm");
  expect(lane?.className).toContain("leading-6");
  expect(lane?.className).not.toContain("text-xs");
});
