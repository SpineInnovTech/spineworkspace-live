// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContextAssemblyDashboard } from "./context-assembly-dashboard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ContextAssemblyDashboard", () => {
  it("renders this tenant's traces and drops another tenant's rows", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          tenantId: "tenant-a",
          traces: [
            {
              fetchRunId: "run-a",
              tenantId: "tenant-a",
              principalId: "principal-a",
              status: "assembled",
              latencyMs: 18,
              exclusions: ["work_root_unresolved"],
              configSha: null,
              configAuthority: "unknown",
              startedAt: "2026-10-09T00:00:00.000Z",
              completedAt: "2026-10-09T00:00:00.018Z",
            },
            {
              fetchRunId: "run-b",
              tenantId: "tenant-b",
              principalId: "principal-b",
              status: "assembled",
              latencyMs: 4,
              exclusions: [],
              configSha: null,
              configAuthority: "unknown",
              startedAt: "2026-10-09T00:00:00.000Z",
              completedAt: "2026-10-09T00:00:00.004Z",
            },
          ],
          invalidations: [
            {
              eventId: "ev-a",
              tenantId: "tenant-a",
              cause: "approval",
              createdAt: "2026-10-09T00:00:01.000Z",
            },
          ],
        })
      )
    );

    render(<ContextAssemblyDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/assembled · 18 ms · 2026-10-09T00:00:00.000Z/)).toBeTruthy();
    });
    expect(screen.getByText("Exclusions: work_root_unresolved")).toBeTruthy();
    expect(screen.getByText("approval")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/tenant-b/);
    expect(document.body.textContent).not.toMatch(/run-b/);
    expect(document.body.textContent).not.toMatch(/healthy/i);
  });

  it("does not fabricate metrics when platform:read is missing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "PLATFORM_READ_REQUIRED" }), { status: 403 }))
    );
    render(<ContextAssemblyDashboard />);
    await waitFor(() => {
      expect(screen.getByText(/Platform read is required/)).toBeTruthy();
    });
    expect(document.body.textContent).not.toMatch(/healthy/i);
    expect(document.body.textContent).not.toMatch(/99\.98%/);
  });

  it("does not fabricate metrics when the gateway refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "no" }), { status: 503 }))
    );
    render(<ContextAssemblyDashboard />);
    await waitFor(() => {
      expect(screen.getByText(/Context assembly traces are unavailable/)).toBeTruthy();
    });
    expect(document.body.textContent).not.toMatch(/healthy/i);
  });
});
