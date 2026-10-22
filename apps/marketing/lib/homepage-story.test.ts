import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { MARKETING_POSITIONING } from "./marketing-positioning";

const homeSource = readFileSync(
  new URL("../components/product-home.tsx", import.meta.url),
  "utf8",
);
const previewSource = readFileSync(
  new URL("../components/workspace-preview.tsx", import.meta.url),
  "utf8",
);

describe("product homepage human–AI story", () => {
  it("leads with a shared workbench and human authority", () => {
    expect(MARKETING_POSITIONING.hero.headline).toBe("One workbench for");
    expect(MARKETING_POSITIONING.hero.accent).toBe("people and AI.");
    expect(MARKETING_POSITIONING.hero.lead).toContain("shared business context");
    expect(homeSource).toContain("AI builds the context. Humans keep the authority.");
  });

  it("tells the promised story in the approved order", () => {
    const anchors = [
      'id="how-it-works"',
      'aria-labelledby="boundaries-title"',
      'aria-labelledby="context-layer-title"',
      'aria-labelledby="readiness-title"',
      'aria-labelledby="example-story-title"',
      'aria-labelledby="final-cta-title"',
    ];
    const positions = anchors.map((anchor) => homeSource.indexOf(anchor));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("shows a reviewable Twin proposal within the Workbench and qualifies the preview", () => {
    expect(previewSource).toContain("Spine Twin · Proposal");
    expect(previewSource).toContain("Human review");
    expect(previewSource).toContain("Illustrative interface · no live data");
  });
});
