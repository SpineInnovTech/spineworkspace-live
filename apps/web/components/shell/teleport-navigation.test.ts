import { describe, expect, it } from "vitest";
import { CANONICAL_DOMAIN_SHELL_IDS } from "@spineworkspace/workbench-config";
import { resolveProjectionLabel, workspaceViewHref } from "./teleport-navigation";

describe("Workspace search destinations", () => {
  it.each(CANONICAL_DOMAIN_SHELL_IDS)("keeps the %s entry inside current Web route ownership", (domain) => {
    const target = workspaceViewHref(domain);
    expect(target).toMatch(/^\/workspace\/work\/[a-z-]+\/[a-z-]+$/);
    expect(target).not.toContain("://");
    expect(target).not.toContain("/work/domains/");
  });

  it("preserves aliases, the Founder home view and the Personal boundary", () => {
    expect(workspaceViewHref("businessops")).toBe("/workspace/work/operations/dashboard");
    expect(workspaceViewHref("founderops")).toBe("/workspace/work/founderops/company-overview");
    expect(workspaceViewHref("founder")).toBe("/workspace/work/founder/company-overview");
    expect(workspaceViewHref("personal")).toBe("/workspace/personal/notes");
    expect(workspaceViewHref("orgmemory")).toBe("/workspace/work/orgmemory/dashboard");
    expect(resolveProjectionLabel("businessops")).toBe(resolveProjectionLabel("operations"));
  });

  it("rejects nonexistent views and preserves only the selected view's resolved URL context", () => {
    expect(workspaceViewHref("sales", "not-a-view")).toBeNull();
    expect(workspaceViewHref("unknown", "dashboard")).toBeNull();
    expect(workspaceViewHref("sales", "leads", "/workspace/work/sales/leads?entity_id=lead-1&work_id=work-1#activity"))
      .toBe("/workspace/work/sales/leads?entity_id=lead-1&work_id=work-1#activity");
    expect(workspaceViewHref("sales", "leads", "https://outside.test/workspace/work/sales/leads"))
      .toBe("/workspace/work/sales/leads");
    expect(workspaceViewHref("sales", "leads", "/workspace/work/finance/invoices?entity_id=invoice-1"))
      .toBe("/workspace/work/sales/leads");
  });
});
