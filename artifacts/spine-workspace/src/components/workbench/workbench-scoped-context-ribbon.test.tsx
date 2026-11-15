// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkbenchScopedContextRibbon } from "./workbench-scoped-context-ribbon";

vi.mock("@/lib/hooks/use-goals-context", () => ({
  useGoalsContext: () => ({ status: "idle" }),
}));

describe("WorkbenchScopedContextRibbon", () => {
  afterEach(() => cleanup());

  it("prioritizes three setup steps when business context has no profile", () => {
    render(<WorkbenchScopedContextRibbon domainLabel="Account Success" />);
    expect(screen.getByRole("region", { name: "Set up your workspace" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Set up connections" }).getAttribute("href")).toBe("/workspace/setup#setup-connection");
    expect(screen.queryByText("Evidence")).toBeNull();
    expect(screen.queryByText("Same scoped context")).toBeNull();
  });

  it("renders GOAL EVIDENCE CONTROL cards from goalsContext slice", () => {
    render(
      <WorkbenchScopedContextRibbon
        domainLabel="Account Success"
        goalsContext={{
          contract_version: "goals-canvas.v1",
          operating_profile_ref: {
            profile_id: "opp_1",
            version: 1,
            primary_category: "product",
            active_categories: ["product"],
          },
          evaluations: [
            {
              evaluation_id: "ev1",
              goal_id: "g1",
              goal_title: "Reduce time-to-value",
              result: "on_track",
              progress: 0.5,
              evaluated_at: new Date().toISOString(),
            },
          ],
        }}
      />
    );
    expect(screen.getByTestId("workbench-scoped-context-ribbon")).toBeDefined();
    expect(screen.getByText("Goal")).toBeDefined();
    expect(screen.getByText("Reduce time-to-value")).toBeDefined();
    expect(screen.getByText("Evidence")).toBeDefined();
    expect(screen.getByText("Control")).toBeDefined();
  });
});
