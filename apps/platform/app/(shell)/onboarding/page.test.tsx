import { beforeEach, expect, it, vi } from "vitest";

const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT:${to}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect }));

import OnboardingPage from "./page";

beforeEach(() => {
  redirect.mockClear();
});

it("does not start the Platform console with onboarding; it opens the console home", () => {
  expect(() => OnboardingPage()).toThrow("NEXT_REDIRECT:/");
  expect(redirect).toHaveBeenCalledWith("/");
});

it("never sends a console visitor into a Platform onboarding flow", () => {
  expect(() => OnboardingPage()).toThrow();
  expect(redirect).not.toHaveBeenCalledWith(expect.stringContaining("onboarding"));
});
