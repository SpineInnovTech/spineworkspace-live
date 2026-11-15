/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CustomerZeroWorkbench } from "@/components/customer-zero/customer-zero-workbench";

describe("Customer Zero Workbench", () => {
  afterEach(cleanup);

  it("opens on the cross-domain operating view", () => {
    render(<CustomerZeroWorkbench embedded />);

    expect(screen.getByRole("heading", { name: "Customer Zero Workbench" })).toBeTruthy();
    expect(screen.getByText("How SpineWorkspace is operating today")).toBeTruthy();
    expect(screen.queryByText("GTM Command Center")).toBeNull();
    expect(screen.getByText("Website narrative refresh")).toBeTruthy();
  });

  it("opens Content Studio and previews a presentation", async () => {
    const user = userEvent.setup();
    render(<CustomerZeroWorkbench embedded />);

    await user.click(screen.getByRole("button", { name: "Open Content Studio from compact rail" }));
    await user.click(screen.getByRole("button", { name: /Design-partner sales deck/ }));

    expect(screen.getByRole("heading", { name: "Design-partner sales deck" })).toBeTruthy();
    expect(screen.getByText("Slide 1 — The operating gap")).toBeTruthy();
  });

  it("filters the priority queue to one workspace", async () => {
    const user = userEvent.setup();
    render(<CustomerZeroWorkbench embedded />);

    await user.selectOptions(screen.getByLabelText("Domain"), "Technology");

    expect(screen.getByText("Spine schema migration")).toBeTruthy();
    expect(screen.queryByText("Website narrative refresh")).toBeNull();
  });

  it("opens exact approval evidence", async () => {
    const user = userEvent.setup();
    render(<CustomerZeroWorkbench embedded />);

    await user.click(screen.getByRole("button", { name: "Review approval" }));

    expect(screen.getByRole("dialog", { name: "Approval review" })).toBeTruthy();
    expect(screen.getByText("Partner Onboarding DB (Drive)")).toBeTruthy();
    expect(screen.getByText("v1.3")).toBeTruthy();
  });

  it("can hide and restore the Twin pane", async () => {
    const user = userEvent.setup();
    render(<CustomerZeroWorkbench embedded />);

    await user.click(screen.getByRole("button", { name: "Hide Twin" }));
    expect(screen.queryByRole("complementary", { name: "Twin" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Show Twin" }));
    expect(screen.getByRole("complementary", { name: "Twin" })).toBeTruthy();
  });
});
