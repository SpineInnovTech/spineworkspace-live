import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAUNCH_SOLUTIONS } from "./launch-solutions";
import { WORKBENCH_SCREENSHOT_CATALOG } from "./workbench-screenshots";
import {
  DEMO_CAPTURE_DOMAINS,
  DEMO_CAPTURE_LABEL,
  DEMO_CAPTURE_MANIFEST,
  getDemoCapture,
  getDemoCaptureDomain,
  getDomainDemoCaptures,
  getFeaturedDemoCaptures,
} from "./demo-capture-manifest";

// Read intrinsic WebP dimensions independently of the manifest's constants.
// The library includes both lossy VP8 and lossless VP8L original captures.
function webpDimensions(bytes: Buffer): { width: number; height: number } {
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("Capture is not a WebP image");
  }
  for (let offset = 12; offset + 8 <= bytes.length; ) {
    const type = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === "VP8 ") {
      return {
        width: bytes.readUInt16LE(data + 6) & 0x3fff,
        height: bytes.readUInt16LE(data + 8) & 0x3fff,
      };
    }
    if (type === "VP8L") {
      const packed = bytes.readUInt32LE(data + 1);
      return { width: (packed & 0x3fff) + 1, height: ((packed >>> 14) & 0x3fff) + 1 };
    }
    if (type === "VP8X") {
      return {
        width: bytes.readUIntLE(data + 4, 3) + 1,
        height: bytes.readUIntLE(data + 7, 3) + 1,
      };
    }
    offset = data + size + (size % 2);
  }
  throw new Error("Capture contains no supported WebP image chunk");
}

describe("reviewed demo capture manifest", () => {
  it("references existing original files with intrinsic dimensions, not assumed crop dimensions", () => {
    for (const capture of DEMO_CAPTURE_MANIFEST) {
      for (const image of [capture.desktop, capture.mobile].filter(
        (value) => value !== undefined
      )) {
        expect(image.src).toMatch(/^\/images\/workbench\/[a-z0-9/-]+\.webp$/);
        const bytes = readFileSync(new URL(`../public${image.src}`, import.meta.url));
        const dimensions = webpDimensions(bytes);
        expect({ width: image.width, height: image.height }, image.src).toEqual(dimensions);
        expect(image.viewport, image.src).toEqual(dimensions);
      }
    }
  });

  it("retains the documented capture route and mobile source for each original", () => {
    const originals = Object.values(WORKBENCH_SCREENSHOT_CATALOG).flatMap((domain) =>
      Object.values(domain.screenshots)
    );
    for (const capture of DEMO_CAPTURE_MANIFEST) {
      const original = originals.find((item) => item.desktop === capture.desktop.src);
      expect(original, capture.id).toBeDefined();
      expect(capture.route, capture.id).toBe(original!.route);
      expect(capture.mobile?.src, capture.id).toBe(original!.mobile);
    }
  });

  it("covers each launch domain exactly without borrowing a different domain's captures", () => {
    expect(Object.keys(DEMO_CAPTURE_DOMAINS).sort()).toEqual(
      LAUNCH_SOLUTIONS.map((domain) => domain.id).sort()
    );
    expect(new Set(DEMO_CAPTURE_MANIFEST.map((capture) => capture.id)).size).toBe(
      DEMO_CAPTURE_MANIFEST.length
    );
    for (const domain of Object.values(DEMO_CAPTURE_DOMAINS)) {
      for (const id of domain.captureIds) expect(getDemoCapture(id)?.domainId, id).toBe(domain.id);
      for (const capture of getDomainDemoCaptures(domain.id))
        expect(capture.domainId).toBe(domain.id);
    }
    for (const domain of ["ops", "personal"]) {
      expect(getDemoCaptureDomain(domain)?.status).toBe("missing");
      expect(getDemoCaptureDomain(domain)?.captureIds).toEqual([]);
      expect(getDomainDemoCaptures(domain)).toEqual([]);
    }
    for (const unknown of [undefined, "", "unknown", "__proto__", "constructor", "toString"]) {
      expect(getDemoCaptureDomain(unknown)).toBeUndefined();
      expect(getDomainDemoCaptures(unknown)).toEqual([]);
    }
  });

  it("keeps empty, broken and qualified historical views out of featured captures", () => {
    const featured = getFeaturedDemoCaptures();
    expect(featured.map((capture) => capture.id).sort()).toEqual([
      "finance-invoices",
      "operations-workflows",
      "productengineering-roadmap",
      "revops-forecast",
      "sales-pipeline",
    ]);
    expect(getDemoCapture("revops-dashboard")?.status).toBe("rejected");
    expect(getDomainDemoCaptures("revops").map((capture) => capture.id)).toEqual([
      "revops-forecast",
    ]);
    for (const domain of [
      "technical-account-success",
      "content",
      "support",
      "humanresources",
      "legal",
    ]) {
      expect(getDemoCaptureDomain(domain)?.status).toBe("empty");
      expect(getDemoCaptureDomain(domain)?.captureIds.length).toBeGreaterThan(0);
      expect(getDomainDemoCaptures(domain)).toEqual([]);
    }
    expect(getDemoCapture("account-success-readiness")).toMatchObject({
      status: "limited",
      scope: "readiness-only",
    });
    expect(getDemoCapture("founderops-cockpit")?.status).toBe("limited");
  });

  it("labels sample data and preserves unknown timestamps and revisions instead of inventing provenance", () => {
    for (const capture of DEMO_CAPTURE_MANIFEST) {
      expect(capture.label).toBe(DEMO_CAPTURE_LABEL);
      expect(capture.alt).toContain("demo data");
      expect(capture.source).toMatchObject({
        application: "apps/web",
        capturedAt: null,
        applicationRevision: null,
      });
      expect(capture.source.references.length).toBeGreaterThan(0);
      expect(capture.limitations.length).toBeGreaterThan(0);
      expect(`${capture.label} ${capture.caption} ${capture.alt}`).not.toMatch(
        /Live Workbench Views|HOST VERIFIED|guarantees|certified/i
      );
    }
    // A date-shaped filename is not timestamp evidence.
    expect(getDemoCapture("founderops-cockpit")?.source.documentedBatchDate).toBeNull();
  });

  it("describes only populated fields and retains the limitations found in pixel review", () => {
    const sales = getDemoCapture("sales-pipeline")!;
    expect(sales.visibleFields).not.toContain("Owner");
    expect(sales.limitations.join(" ")).toMatch(/Owner and close-date cells are unpopulated/);
    expect(sales.desktop.status).toBe("ready");
    expect(sales.mobile?.status).toBe("limited");
    expect(sales.mobile?.note).toContain("clips");
    const roadmap = getDemoCapture("productengineering-roadmap")!;
    expect(roadmap.visibleFields).toContain("Quarter");
    expect(roadmap.visibleFields).not.toContain("Phase");
    expect(roadmap.limitations.join(" ")).toMatch(/phase, owner and team values are not populated/);
    expect(getDemoCapture("operations-workflows")?.limitations.join(" ")).toMatch(
      /runs, success and nodes are zero/
    );
    expect(getDemoCapture("revops-dashboard")?.limitations.join(" ")).toContain("$NaNK");
    expect(getDemoCapture("founderops-cockpit")?.limitations.join(" ")).toContain(
      "does not establish a verified host connection"
    );
  });
});
