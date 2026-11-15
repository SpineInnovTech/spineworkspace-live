/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ConnectStep } from "./connect-step";

vi.mock("@/components/platform/connect-host-drawer", () => ({
  ConnectHostDrawer: ({ open }: { open: boolean }) => (open ? <div>Host link drawer</div> : null),
  HostLogo: () => <span aria-hidden="true" />,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ConnectStep", () => {
  it("links a host and does not start a Spine-owned OAuth flow", async () => {
    const open = vi.fn();
    vi.stubGlobal("open", open);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("managed-activation")) {
          return {
            ok: true,
            json: async () => ({
              state: "activation_required",
              detail: "No managed provider consent path is configured.",
            }),
          };
        }
        return { ok: true, json: async () => ({ hosts: [], resources: [], externalAccounts: [] }) };
      }),
    );

    const onComplete = vi.fn();
    render(<ConnectStep onComplete={onComplete} onError={() => {}} />);

    fireEvent.click(await screen.findByRole("button", { name: "Link a host" }));
    expect(screen.getByText("Host link drawer")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Check managed availability" }));
    expect((await screen.findByRole("status")).textContent).toContain(
      "No managed provider consent path is configured.",
    );
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continue without a host" }));
    expect(onComplete).toHaveBeenCalledWith();
    expect(open).not.toHaveBeenCalled();
    expect(document.body.textContent).not.toContain("connect.nango.dev");
  });
});
