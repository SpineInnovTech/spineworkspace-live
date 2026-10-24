// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("../_components/auth-hero-shell", () => ({ AuthHeroShell: ({ children }: { children: React.ReactNode }) => children }));
import ChooseDomain from "./page";
afterEach(cleanup);
it("offers canonical domain doors without enabling catalog-only platform work or an external return", async () => {
  render(await ChooseDomain({ searchParams: Promise.resolve({ intent: "signup", next: "https://untrusted.example" }) }));
  const sales = new URL(screen.getByRole("link", { name: "Sales" }).getAttribute("href")!);
  expect(sales.hostname).toBe("sales.spineworkspace.com");
  expect(sales.pathname).toBe("/signup");
  expect(sales.searchParams.get("next")).toBe("/work");
  expect(screen.queryByRole("link", { name: /Platform/ })).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(13);
});
