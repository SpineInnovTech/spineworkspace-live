// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  DiscoverOnboarding,
  DOMAIN_TO_DEFAULT_ROLE,
  resolveDomainLabel,
} from "./discover-onboarding";
import { WORK_ROLE_OPTIONS } from "@spineworkspace/workbench-config";
const navigation = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
const entries = [
  ["account-success", "cs-manager", "dashboard"],
  ["technical-account-success", "tam", "dashboard"],
  ["sales", "sales-rep", "dashboard"],
  ["revops", "revops", "dashboard"],
  ["marketing", "marketing", "dashboard"],
  ["content", "content", "dashboard"],
  ["service", "service", "dashboard"],
  ["support", "support", "dashboard"],
  ["productengineering", "engineering", "dashboard"],
  ["finance", "finance", "dashboard"],
  ["humanresources", "hr", "dashboard"],
  ["legal", "legal", "dashboard"],
  ["founderops", "founder", "dashboard"],
  ["operations", "operations", "dashboard"],
  ["ops", "ops", "dashboard"],
  ["personal", "personal", "notes"],
];
// Account Success projections ask once which responsibility applies (since fc811471); the
// cases below cover them. Every other domain opens automatically on first entry.
const accountSuccess = new Set(["account-success", "technical-account-success"]);
it.each(entries.filter(([domain]) => !accountSuccess.has(domain)))(
  "opens %s automatically with its permitted %s profile",
  async (domain, role, view) => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          availableWorkRoles: WORK_ROLE_OPTIONS.map((o) => o.role),
          workProfile: null,
          membershipRole: "owner",
        })
      )
      .mockResolvedValueOnce(Response.json({ workProfile: { role, projectionId: domain } }))
      .mockResolvedValueOnce(
        Response.json({ state: { profileReady: true, profile: { department: domain } } })
      );
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain={domain} />);
    const next =
      domain === "personal" ? "/workspace/personal/notes" : `/workspace/work/${domain}/${view}`;
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith(next));
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ role, entryDomain: domain });
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText(/copy.*url/i)).toBeNull();
  }
);
it.each([
  ["engineering", "productengineering", "engineering"],
  ["product-engineering", "productengineering", "engineering"],
  ["hr", "humanresources", "hr"],
  ["human-resources", "humanresources", "hr"],
  ["contracts", "legal", "legal"],
  ["businessops", "operations", "operations"],
  ["helpdesk", "support", "support"],
])("keeps alias %s mapped to %s without asking again", async (alias, domain, role) => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ availableWorkRoles: WORK_ROLE_OPTIONS.map((o) => o.role), workProfile: null })
    )
    .mockResolvedValueOnce(Response.json({ workProfile: { role, projectionId: domain } }))
    .mockResolvedValueOnce(
      Response.json({ state: { profileReady: true, profile: { department: domain } } })
    );
  vi.stubGlobal("fetch", fetcher);
  render(<DiscoverOnboarding entryDomain={alias} />);
  await waitFor(() =>
    expect(navigation.replace).toHaveBeenCalledWith(`/workspace/work/${domain}/dashboard`)
  );
  expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ role, entryDomain: domain });
  expect(resolveDomainLabel(alias)).toBe(resolveDomainLabel(domain));
  expect(DOMAIN_TO_DEFAULT_ROLE[alias]).toBe(role);
});
it.each([
  ["account-success", "cs-manager"],
  ["technical-account-success", "tam"],
])("asks once which %s responsibility applies on first entry", async (domain) => {
  const fetcher = vi.fn(async () =>
    Response.json({ availableWorkRoles: WORK_ROLE_OPTIONS.map((o) => o.role), workProfile: null })
  );
  vi.stubGlobal("fetch", fetcher);
  render(<DiscoverOnboarding entryDomain={domain} />);
  expect(
    await screen.findByRole("heading", { name: "What are you responsible for?" })
  ).toBeTruthy();
  expect(navigation.replace).not.toHaveBeenCalled();
  expect(
    fetcher.mock.calls.some(
      (call) => (call as unknown[])[1] && ((call as unknown[])[1] as RequestInit).method === "POST"
    )
  ).toBe(false);
});
it.each([
  ["cs", "account-success", "cs-manager", "csm"],
  ["tam", "technical-account-success", "tam", "tam"],
])(
  "keeps alias %s mapped to %s without asking again for a returning %s profile",
  async (alias, domain, role, responsibility) => {
    const fetcher = vi.fn(async (url: string) =>
      url.endsWith("/state")
        ? Response.json({ state: { profileReady: true, profile: { department: domain } } })
        : Response.json({
            availableWorkRoles: WORK_ROLE_OPTIONS.map((o) => o.role),
            workProfile: { role, projectionId: domain, responsibility },
          })
    );
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain={alias} />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith(`/workspace/work/${domain}/dashboard`)
    );
    expect(screen.queryByRole("heading", { name: "What are you responsible for?" })).toBeNull();
    expect(
      fetcher.mock.calls.some(
        (call) =>
          (call as unknown[])[1] && ((call as unknown[])[1] as RequestInit).method === "POST"
      )
    ).toBe(false);
    expect(resolveDomainLabel(alias)).toBe(resolveDomainLabel(domain));
    expect(DOMAIN_TO_DEFAULT_ROLE[alias]).toBe(role);
  }
);
it.each(["/workspace/work/sales/pipeline", "/workspace/settings"])(
  "preserves the requested destination %s",
  async (next) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            availableWorkRoles: ["sales-rep"],
            workProfile: { role: "sales-rep", projectionId: "sales" },
          })
        )
        .mockResolvedValueOnce(
          Response.json({ state: { profileReady: true, profile: { department: "sales" } } })
        )
    );
    render(<DiscoverOnboarding entryDomain="sales" nextPath={next} />);
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith(next));
  }
);
