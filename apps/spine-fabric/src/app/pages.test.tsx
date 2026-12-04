import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// The page reads request headers for the session seam; without one it must render the signed-out view.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

import FabricHomePage from "./page";
import FabricModulePage, { generateStaticParams } from "./[module]/page";

const page = async (slug: string) => renderToStaticMarkup(await FabricModulePage({ params: Promise.resolve({ module: slug }) }));
const home = async () => renderToStaticMarkup(await FabricHomePage());

describe("Spine Fabric pages", () => {
  it("opens Fabric Home in the shared shell, signed out, on the PLT-SFS-001 store overview", async () => {
    const html = await home();
    expect(html).toContain('data-shell-application="spine-fabric"');
    expect(html).toMatch(/href="\/" aria-current="page"[^>]*>Spine Fabric<\/a>/);
    expect(html).toContain("Not signed in");
    expect(html).toContain("Sign in through One Auth to load your organization");
    expect(html).toContain("Spine Fabric Store Overview");
    expect(html).toContain("Storage modules");
    for (const name of ["Entity Store", "Event Store", "Organization Memory", "Data Governance"]) expect(html).toContain(name);
  });

  it("serves one static route per module and nothing else", async () => {
    expect(generateStaticParams()).toHaveLength(27);
    await expect(page("unknown")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("renders a module with its screens, its place in the navigation and where the Console still serves it", async () => {
    const html = await page("continuity");
    expect(html).toContain("<h1");
    expect(html).toContain("Cross-session and cross-host continuity.");
    expect(html).toContain("Checkpoints");
    expect(html).toMatch(/href="\/continuity" aria-current="page"/);
    expect(html).toMatch(/href="https:\/\/platform\.[^"]+\/context\/continuity"/);
  });

  it("shows no data without a verified session", async () => {
    for (const html of [await home(), await page("entity-store"), await page("data-quality")]) {
      expect(html).not.toMatch(/\b\d{2,}\s+(entities|records|events|objects|collections)\b/i);
      expect(html).not.toContain("Live Gateway");
      expect(html).toContain("Standby");
    }
  });
});
