// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { publicSolutions } from "@spineworkspace/workbench-config";
import { SolutionLanding } from "./solution-landing";

vi.mock("next/font/google", () => ({ Plus_Jakarta_Sans: () => ({ className: "public-font" }) }));
vi.mock("@spineworkspace/design-system/components/magicui/magic-card", () => ({
  MagicCard: ({ children, className }: { children: React.ReactNode; className?: string }) => React.createElement("article", { className }, children),
}));
afterEach(cleanup);
function show() {
  const solutions = publicSolutions();
  render(<SolutionLanding solution={solutions.find(item => item.domainId === "sales")!} solutions={solutions} capture={null} productOrigin="https://spineworkspace.com" />);
}
describe("Public pricing controls", () => {
  it("allows clearing and replacing quantities without retaining an incorrect estimate", () => {
    show();
    const people = screen.getByRole("spinbutton", { name: /^People / }) as HTMLInputElement;
    fireEvent.change(people, { target: { value: "" } });
    expect(people.value).toBe("");
    expect(screen.getByLabelText("Workspace price estimate").textContent).toContain("Enter valid whole-number quantities");
    fireEvent.change(people, { target: { value: "1" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: /^Connected tools / }), { target: { value: "0" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: /^High-frequency sync streams / }), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Annual billing/ }));
    expect(screen.getByLabelText("Workspace price estimate").textContent).toContain("$23.20");
    expect(screen.getByLabelText("Workspace price estimate").textContent).toContain("$278.40 billed annually");
  });
  it("provides named step controls that respect seat and tool minimums", () => {
    show();
    const decreasePeople = screen.getByRole("button", { name: "Decrease People" }) as HTMLButtonElement;
    for (let i = 0; i < 4; i++) fireEvent.click(decreasePeople);
    expect((screen.getByRole("spinbutton", { name: /^People / }) as HTMLInputElement).value).toBe("1");
    expect(decreasePeople.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Increase People" }));
    expect((screen.getByRole("spinbutton", { name: /^People / }) as HTMLInputElement).value).toBe("2");
    const decreaseTools = screen.getByRole("button", { name: "Decrease Connected tools" }) as HTMLButtonElement;
    for (let i = 0; i < 3; i++) fireEvent.click(decreaseTools);
    expect((screen.getByRole("spinbutton", { name: /^Connected tools / }) as HTMLInputElement).value).toBe("0");
    expect(decreaseTools.disabled).toBe(true);
  });
});
