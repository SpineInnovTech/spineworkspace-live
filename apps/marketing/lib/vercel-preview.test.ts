import { afterEach, expect, it, vi } from "vitest";
import { marketingPreviewHref } from "./vercel-preview";

afterEach(() => vi.unstubAllEnvs());

it("keeps the public workspace root on Marketing without intercepting Web workspace routes", () => {
  vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "1");
  expect(marketingPreviewHref("/workspace#overview")).toBe("/_marketing/workspace#overview");
  expect(marketingPreviewHref("/workspace/my-work")).toBe("/workspace/my-work");
  expect(marketingPreviewHref("/login")).toBe("/login");
  vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
  expect(marketingPreviewHref("/workspace")).toBe("/workspace");
});
