import { afterEach, expect, it, vi } from "vitest";
import { completeSessionNavigation } from "./complete-session-navigation";
afterEach(() => vi.unstubAllGlobals());

it("starts a fresh document after a completed session while preserving the selected return path", () => {
  const replace = vi.fn();
  vi.stubGlobal("window", { location: { origin: "https://app.example.test", replace } });
  completeSessionNavigation("/workspace/work/finance/dashboard?filter=mine#today");
  expect(replace).toHaveBeenCalledWith("/workspace/work/finance/dashboard?filter=mine#today");
});

it("does not navigate to a foreign origin", () => {
  const replace = vi.fn();
  vi.stubGlobal("window", { location: { origin: "https://app.example.test", replace } });
  completeSessionNavigation("//foreign.example/path");
  expect(replace).toHaveBeenCalledWith("/workspace");
});
