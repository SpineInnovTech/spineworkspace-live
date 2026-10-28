// @vitest-environment jsdom

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { GlobalCommandPalette } from "./global-command-palette";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/components/providers/department-provider", () => ({ useDepartment: () => ({ slug: "sales" }) }));
vi.mock("@/lib/projections", () => ({
  resolveViewerFromDepartment: () => ({}),
  visibleProjectionGroups: () => [],
}));

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Global command palette", () => {
  it("keeps its accessible title and close control inside the dialog", () => {
    const onOpenChange = vi.fn();
    render(<GlobalCommandPalette open onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog", { name: "Command Palette" });

    expect(within(dialog).getByRole("heading", { name: "Command Palette" })).toBeDefined();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("labels navigation honestly and hides unavailable Twin actions", () => {
    const onOpenChange = vi.fn();
    render(<GlobalCommandPalette open onOpenChange={onOpenChange} />);

    expect(screen.queryByRole("option", { name: /Ask your Twin/ })).toBeNull();
    expect(screen.queryByText(/Ctrl\+[NT]/)).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Open email" }));
    expect(push).toHaveBeenCalledWith("/workspace/communications/email");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("accepts the shifted keyboard shortcut and invokes an available Twin action", () => {
    const onAIOpen = vi.fn();
    render(<GlobalCommandPalette onAIOpen={onAIOpen} />);
    fireEvent.keyDown(document, { key: "P", ctrlKey: true, shiftKey: true });

    fireEvent.click(screen.getByRole("option", { name: /Ask your Twin/ }));
    expect(onAIOpen).toHaveBeenCalledOnce();
  });
});
