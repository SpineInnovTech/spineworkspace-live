// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import WorkspacePage from "./page";

vi.mock("@/app/(workspace)/home/_components/home-ia-surface", () => ({
  HomeIASurface: () => <section data-testid="home-ia-surface">Spine home</section>,
}));

afterEach(() => {
  cleanup();
});

describe("WorkspacePage (/workspace route)", () => {
  it("projects the Spine home surface", async () => {
    const page = await WorkspacePage();
    render(page);

    expect(screen.getByTestId("home-ia-surface")).toBeDefined();
    expect(screen.queryByTestId("blueprint-workbench")).toBeNull();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("ignores mode query params that used to open invented canvas, graph, and twin shells", async () => {
    const page = await WorkspacePage({
      searchParams: Promise.resolve({ mode: "canvas" }),
    });
    render(page);

    expect(screen.getByTestId("home-ia-surface")).toBeDefined();
    expect(screen.queryByText("Acme Corp — Renewal Plan")).toBeNull();
    expect(screen.queryByTestId("canvas-mode")).toBeNull();
    expect(screen.queryByTestId("graph-mode")).toBeNull();
    expect(screen.queryByTestId("twin-mode")).toBeNull();
  });
});
