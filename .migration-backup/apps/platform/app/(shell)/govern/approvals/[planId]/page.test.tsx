import { createElement, type ButtonHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";

const { getViewer, readApprovalReview, readApprovalQueue } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  readApprovalReview: vi.fn(),
  readApprovalQueue: vi.fn(),
}));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/lib/server/console/approval-review", () => ({ readApprovalReview }));
vi.mock("@/lib/server/console/approvals", () => ({ readApprovalQueue }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({
    children,
    title,
    linkCurrent,
  }: {
    children: ReactNode;
    title?: string;
    linkCurrent?: boolean;
  }) =>
    createElement(
      "main",
      { "data-title": title, "data-link-current": linkCurrent ? "yes" : "no" },
      children
    ),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));
vi.mock("@spineworkspace/design-system/primitives", () => {
  const panel = ({ title, children }: { title?: string; children: ReactNode }) =>
    createElement("section", null, title, children);
  return {
    consoleFieldLabelClass:
      "text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground",
    Banner: panel,
    Panel: panel,
    PlatformBadge: panel,
    Button: ({
      variant: _variant,
      size: _size,
      ...props
    }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) =>
      createElement("button", props),
    Textarea: (props: TextareaHTMLAttributes<HTMLTextAreaElement>) =>
      createElement("textarea", props),
    // The list page renders the shared governance-ui panel, which builds its table from these.
    ...Object.fromEntries(
      [
        ["CoreTable", "table"],
        ["CoreTableHeader", "thead"],
        ["CoreTableBody", "tbody"],
        ["CoreTableRow", "tr"],
        ["CoreTableHead", "th"],
        ["CoreTableCell", "td"],
      ].map(([name, tag]) => [name, ({ children }: { children?: ReactNode }) => createElement(tag, null, children)])
    ),
  };
});
vi.mock("@/components/access/access-data", () => ({
  formatAccessTime: (value: string) => value,
  AccessTable: ({ rows }: { rows: { id: string; cells: ReactNode[] }[] }) =>
    createElement(
      "table",
      null,
      createElement(
        "tbody",
        null,
        rows.map((row) =>
          createElement(
            "tr",
            { key: row.id },
            row.cells.map((cell, index) => createElement("td", { key: index }, cell))
          )
        )
      )
    ),
}));
import ApprovalReviewPage from "./page";
import ApprovalsPage from "../page";

const viewer = {
  userId: "reviewer",
  tenantId: "tenant-review",
  workspaceId: "workspace-review",
  profile: "admin",
  via: "session",
};
const review = {
  planId: "xpl_review",
  planHash: "a".repeat(64),
  capabilityId: "ticket.create",
  toolCapabilityId: "jira.ticket.create",
  risk: "medium",
  reversibility: "reversible",
  createdAt: "2026-11-10T00:00:00Z",
  effects: [
    { operation: "create", targetType: "ticket", description: "Create the reviewed ticket" },
  ],
};
const page = () => ApprovalReviewPage({ params: Promise.resolve({ planId: review.planId }) });
beforeEach(() => {
  vi.clearAllMocks();
  getViewer.mockResolvedValue(viewer);
  readApprovalReview.mockResolvedValue({ state: "ready", review });
});

it("renders the saved effects before decision review and waits for fresh decision authority", async () => {
  const html = renderToStaticMarkup(await page());
  expect(readApprovalReview).toHaveBeenCalledWith(viewer, review.planId);
  expect(html).toContain(`data-title="${review.capabilityId}"`);
  expect(html).toContain('data-link-current="yes"');
  expect(html).toContain("Create the reviewed ticket");
  expect(html).toContain(review.planHash);
  expect(html).toContain("Approval at a glance");
  expect(html).toContain("Risk tier");
  expect(html).toContain("Authority chain");
  expect(html).toContain("Verified human");
  expect(html.indexOf("Approval at a glance")).toBeLessThan(html.indexOf("Plan summary"));
  expect(html.indexOf("Plan summary")).toBeLessThan(html.indexOf("Authority chain"));
  expect(html.indexOf("Authority chain")).toBeLessThan(html.indexOf("Declared effects"));
  expect(html).toContain("Decision and execution");
  expect(html).toContain("Loading current decision authority");
  expect(html).toMatch(/role="status"[^>]*class="text-sm leading-6"|class="text-sm leading-6"[^>]*role="status"/);
  expect(html.indexOf("Declared effects")).toBeLessThan(html.indexOf("Decision and execution"));
  expect(html).not.toContain("Approve and execute");
  expect(html).not.toContain("<form");
});

it("renders recovery instead of empty content if the session expired", async () => {
  getViewer.mockResolvedValue(null);
  expect(renderToStaticMarkup(await page())).toContain("Verify your session");
  expect(readApprovalReview).not.toHaveBeenCalled();
});

it("does not load an admin plan summary for a member", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "member" });
  await expect(page()).rejects.toThrow("not found");
  expect(readApprovalReview).not.toHaveBeenCalled();
});

it.each(["not_found", "denied", "unavailable", "unbound"])(
  "shows an explicit %s state without old plan contents",
  async (state) => {
    readApprovalReview.mockResolvedValue({ state });
    const html = renderToStaticMarkup(await page());
    expect(html).toMatch(/Plan not available|Plan review access denied|Plan review unavailable/);
    expect(html).not.toContain("Create the reviewed ticket");
  }
);

it("links workspace plans to decision review while retaining personal grant restrictions", async () => {
  readApprovalQueue.mockResolvedValue({
    state: "ready",
    truncated: false,
    approvals: [
      {
        kind: "workspace",
        planId: review.planId,
        capabilityId: review.capabilityId,
        risk: "medium",
        issuedAt: review.createdAt,
        expiresAt: review.createdAt,
      },
      { kind: "personal_hubspot", issuedAt: review.createdAt, expiresAt: review.createdAt },
      {
        kind: "personal_hubspot",
        issuedAt: review.createdAt,
        expiresAt: review.createdAt,
        work: { grantId: "grant", planId: "xpl_personal", workId: "work" },
      },
    ],
  });
  const html = renderToStaticMarkup(await ApprovalsPage());
  expect(html).toContain('href="/govern/approvals/xpl_review"');
  expect(html).toContain("Review restricted to the grant owner");
  expect(html).toContain("/workspace/twin?");
  expect(html).not.toContain('href="/govern/approvals/xpl_personal"');
});

it("tells a member that owners and admins review the queue instead of returning not found", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "member" });
  const html = renderToStaticMarkup(await ApprovalsPage());
  expect(html).toContain("Owners and admins review this queue");
  expect(readApprovalQueue).not.toHaveBeenCalled();
});
