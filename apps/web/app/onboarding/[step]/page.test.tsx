// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ identity: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({cookie: "spine_entry_domain=account-success"}) }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); } }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: state.identity }));
vi.mock("@/components/onboarding/onboarding-container", () => ({ OnboardingContainer: () => null }));
vi.mock("@/components/onboarding/discover-onboarding", () => ({ DiscoverOnboarding: ({entryDomain}: {entryDomain: string}) => <p>{entryDomain}</p> }));
import Page from "./page";
afterEach(cleanup);
const props = (query: Record<string,string>) => ({params:Promise.resolve({step:"welcome"}),searchParams:Promise.resolve(query)});
describe("server onboarding recovery", () => {
  it.each([["content", "/workspace/work/content/dashboard"], ["personal", "/workspace/personal/notes"]])("keeps %s on an expired session", async (domain, next) => {
    state.identity.mockResolvedValue({status:401,user:null});
    const url = `/login?${new URLSearchParams({next,entry_domain:domain})}`;
    await expect(Page(props({entry_domain:domain}))).rejects.toThrow(`REDIRECT:${url}`);
  });
  it("retains current Sales intent in a membership retry", async () => {
    state.identity.mockResolvedValue({status:503,user:null});
    render(await Page(props({next:"/workspace/work/sales/dashboard"})));
    const retry = new URL(screen.getByRole("link", {name:"Retry"}).getAttribute("href")!, "https://app.test");
    expect(retry.searchParams.get("entry_domain")).toBe("sales");
    expect(retry.searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
  });
});
