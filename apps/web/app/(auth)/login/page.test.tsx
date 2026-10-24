import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ host: "sales.spineworkspace.com" }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: state.host }) }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`REDIRECT:${path}`); } }));
vi.mock("../_components/login-content", () => ({ default: () => null }));
vi.mock("../_components/signup-content", () => ({ default: () => null }));
import Login from "./page";
import Signup from "../signup/page";
afterEach(() => { state.host = "sales.spineworkspace.com"; });
describe("domain choice before identity", () => {
  it.each([Login, Signup])("uses the domain-host login without another domain or role form", async (Page) => {
    const page = await Page({ searchParams: Promise.resolve({ next: "/work" }) });
    expect(page.props.hostname).toBe("sales.spineworkspace.com");
  });
  it("sends generic sign-in through domain choice with its return context", async () => {
    state.host = "app.spineworkspace.com";
    await expect(Login({ searchParams: Promise.resolve({ next: "/profile?tab=security" }) }))
      .rejects.toThrow("REDIRECT:/choose-domain?intent=login&next=%2Fprofile%3Ftab%3Dsecurity");
  });
  it("resumes an existing provider callback on its current origin", async () => {
    state.host = "app.spineworkspace.com";
    const page = await Login({ searchParams: Promise.resolve({ code: "opaque-provider-code", state: "opaque-provider-state", next: "/work" }) });
    expect(page.props.hostname).toBe("app.spineworkspace.com");
  });
});
