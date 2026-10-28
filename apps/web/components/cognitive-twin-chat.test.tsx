/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TwinProvider } from "@/lib/twin-context";
import { CognitiveTwinChat } from "./cognitive-twin-chat";
afterEach(cleanup);
describe("Legacy Twin entry", () => {
  it("opens the actual shared AI Workbench instead of simulating a conversation", () => {
    const onOpen = vi.fn();
    render(
      <TwinProvider onOpen={onOpen}>
        <CognitiveTwinChat />
      </TwinProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Twin" }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText("Active")).toBeNull();
  });
  it("does not claim availability outside the workspace shell", () => {
    render(<CognitiveTwinChat />);
    expect(screen.getByRole("button", { name: "Open Twin" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain("Open your workspace");
  });
});
