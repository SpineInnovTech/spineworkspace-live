/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  PLATFORM_CONNECTIONS_PATH,
  WORKBENCH_INTEGRATION_MANAGER_PATH,
} from "@/lib/platform/shared-connections-surface";
import { AdminDashboardView } from "./admin-dashboard-view";

afterEach(() => {
  cleanup();
  delete process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
  delete process.env.NEXT_PUBLIC_PLATFORM_URL;
});

describe("AdminDashboardView Integrations handoff", () => {
  it("opens Workbench Integration Manager without a control-plane origin", () => {
    render(<AdminDashboardView />);
    const link = screen.getByRole("link", { name: "Open Integrations" });
    expect(link.getAttribute("href")).toBe(WORKBENCH_INTEGRATION_MANAGER_PATH);
    expect(link.getAttribute("target")).toBeNull();
    expect(link.getAttribute("href")).not.toContain("view=mine");
  });

  it("opens control-plane Integrate connections when origin is set", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.example.com";
    render(<AdminDashboardView />);
    const link = screen.getByRole("link", { name: "Open Integrations" });
    expect(link.getAttribute("href")).toBe(`https://platform.example.com${PLATFORM_CONNECTIONS_PATH}`);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noreferrer");
  });
});
