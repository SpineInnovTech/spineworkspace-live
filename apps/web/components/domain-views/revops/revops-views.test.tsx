// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const projection = vi.hoisted(() => ({ deals: [
  { id: "deal-1", name: "Northstar rollout expansion", accountName: "Northstar Example Co.", stage: "proposal", amount: 24000, probability: 60, owner: { name: "Example delivery lead", initials: "EL" }, closeDate: "2026-11-18" },
  { id: "deal-2", name: "Northstar follow-up", accountName: "Northstar Example Co.", stage: "qualify", amount: 12000, probability: 30, owner: { name: "Example account owner", initials: "EA" }, closeDate: "2026-12-02" },
  { id: "closed-1", name: "Historical closed opportunity", stage: "closed-won", amount: 1000, probability: 100 },
], pipelineByStage: [] }));
vi.mock("@/lib/hooks/use-hydrate-projection", () => ({ useHydrateProjection: () => ({ data: projection }) }));
import { PipelineView } from "./revops-views";
import { PipelineView as LegacyPipelineView } from "@/components/l1/revops/revops-views";

afterEach(() => cleanup());

describe("Pipeline populated records", () => {
  it.each([PipelineView, LegacyPipelineView])("keeps every populated column reachable in its own keyboard-focusable region", (View) => {
    const originalOrder = projection.deals.map(record => record.id);
    render(<View />);
    fireEvent.click(screen.getByRole("button", { name: "Table", exact: true }));
    const region = screen.getByRole("region", { name: "Pipeline records" });
    region.focus();
    expect(document.activeElement).toBe(region);
    for (const value of ["Northstar rollout expansion", "Example delivery lead", "2026-11-18", "60%", "Northstar follow-up"]) expect(within(region).getByText(value)).toBeTruthy();
    expect(within(region).queryByText("Historical closed opportunity")).toBeNull();
    expect(projection.deals.map(record => record.id)).toEqual(originalOrder);
  });
});
