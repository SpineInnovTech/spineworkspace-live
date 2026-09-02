// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import WorkViewPage from "./page";

describe("server-resolved Work route", () => {
  afterEach(cleanup);

  it("awaits the server loader and renders an honest not-found state", async () => {
    const requestHeaders = new Headers({ host: "sales.spineworkspace.com" });
    const loadRoute = vi.fn(async () => ({
      status: "not_found" as const,
      message: "The selected server Work view was not found.",
    }));

    const page = await WorkViewPage({
      params: Promise.resolve({ view: ["unknown-work-view"] }),
      requestHeaders,
      loadRoute,
    });
    render(page);

    expect(screen.getByRole("status", { name: "Projection not found" })).toBeTruthy();
    expect(screen.getByText("The selected server Work view was not found.")).toBeTruthy();
    expect(loadRoute).toHaveBeenCalledWith({
      viewPath: "unknown-work-view",
      requestHeaders,
    });
  });
});
