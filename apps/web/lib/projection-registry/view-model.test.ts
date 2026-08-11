import { describe, expect, it } from "vitest";
import { getProjection } from "./registry";
import { buildDomainViewModel } from "./view-model";

describe("buildDomainViewModel", () => {
  it("builds deterministic projection-specific preview data", () => {
    const projection = getProjection("sales");
    const view = projection.views.find((candidate) => candidate.path === "pipeline")!;

    const first = buildDomainViewModel(projection, view);
    const second = buildDomainViewModel(projection, view);

    expect(second).toEqual(first);
    expect(first.preview).toBe(true);
    expect(first.entity).toBe("Opportunity");
    expect(first.metrics.length).toBeGreaterThanOrEqual(3);
    expect(first.records.length).toBeGreaterThanOrEqual(6);
    expect(first.records[0].name).toContain("Opportunity");
  });

  it("creates surface-specific structures for board, calendar, feed, and canvas views", () => {
    const sales = getProjection("sales");
    const pipeline = sales.views.find((view) => view.path === "pipeline")!;
    expect(buildDomainViewModel(sales, pipeline).boardColumns.length).toBeGreaterThanOrEqual(3);

    const accountSuccess = getProjection("account-success");
    const calendar = accountSuccess.views.find((view) => view.path === "calendar")!;
    expect(buildDomainViewModel(accountSuccess, calendar).events.length).toBeGreaterThanOrEqual(5);

    const book = getProjection("book-of-records");
    const episodes = book.views.find((view) => view.path === "episodes")!;
    expect(buildDomainViewModel(book, episodes).timeline.length).toBeGreaterThanOrEqual(5);

    const bi = getProjection("business-intelligence");
    const iqHub = bi.views.find((view) => view.path === "iq-hub")!;
    expect(buildDomainViewModel(bi, iqHub).canvasBlocks.length).toBeGreaterThanOrEqual(4);
  });

  it("does not imply persistence or live connector execution", () => {
    const projection = getProjection("marketing");
    const view = projection.views.find((candidate) => candidate.path === "campaigns")!;
    const model = buildDomainViewModel(projection, view);

    expect(model.previewLabel).toMatch(/preview/i);
    expect(model.runtimeStatus).toBe("not-invoked");
    expect(model.sourceSystems).toEqual([]);
  });
});
