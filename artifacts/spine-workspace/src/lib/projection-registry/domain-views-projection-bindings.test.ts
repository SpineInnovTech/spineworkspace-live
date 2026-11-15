import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { getDonorRuntimeBinding } from "./view-bindings";
import {
  REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS,
  REVIEWED_FINANCE_VIEW_IDS,
  REVIEWED_MARKETING_VIEW_IDS,
  REVIEWED_SALES_VIEW_IDS,
  REVIEWED_SUPPORT_VIEW_IDS,
} from "./view-bindings";
import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";

const webRoot = join(process.cwd());

function assertDomainViewsFile(relativePath: string) {
  expect(
    existsSync(join(webRoot, relativePath)),
    `missing canonical surface: ${relativePath}`
  ).toBe(true);
  expect(relativePath.startsWith("components/domain-views/"), relativePath).toBe(true);
}

describe("projection runtime bindings → domain-views surfaces", () => {
  it("reviewed sales/support/marketing/finance bindings resolve under domain-views", () => {
    const sets: Array<{ projectionId: string; viewIds: readonly string[] }> = [
      { projectionId: "sales", viewIds: REVIEWED_SALES_VIEW_IDS },
      { projectionId: "support", viewIds: REVIEWED_SUPPORT_VIEW_IDS },
      { projectionId: "marketing", viewIds: REVIEWED_MARKETING_VIEW_IDS },
      { projectionId: "finance", viewIds: REVIEWED_FINANCE_VIEW_IDS },
    ];
    for (const { projectionId, viewIds } of sets) {
      for (const viewId of viewIds) {
        const binding = getDonorRuntimeBinding(projectionId, viewId);
        expect(binding, `${projectionId}/${viewId}`).toBeTruthy();
        assertDomainViewsFile(binding!.donor.sourcePath);
      }
    }
  });

  it("reviewed account-success bindings use domain-views views or adapters", () => {
    for (const viewId of REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS) {
      const binding = getDonorRuntimeBinding("account-success", viewId);
      expect(binding, viewId).toBeTruthy();
      assertDomainViewsFile(binding!.donor.sourcePath);
    }
  });

  it("SSOT view ids for a domain have a matching views shim on disk", () => {
    for (const [domain, viewIds] of Object.entries(DOMAIN_VIEWS_SSOT)) {
      for (const viewId of viewIds) {
        const viewsDir = join(webRoot, "components/domain-views", domain, "views");
        const candidates = [
          join(viewsDir, `${viewId}-view.tsx`),
          join(viewsDir, `${viewId}.tsx`),
        ];
        expect(
          candidates.some((p) => existsSync(p)),
          `${domain}/${viewId}`
        ).toBe(true);
      }
    }
  });
});
