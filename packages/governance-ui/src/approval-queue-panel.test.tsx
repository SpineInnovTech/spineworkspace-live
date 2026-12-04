import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ApprovalQueuePanel, type ApprovalQueuePanelProps, type ApprovalQueueView } from "./index";

const issuedAt = "2026-12-04T10:00:00Z";
const expiresAt = "2026-12-05T10:00:00Z";
const work = {
  grantId: "00000000-0000-4000-8000-000000000000",
  planId: "xpl_work",
  workId: "work-1",
};

function render(
  queue: ApprovalQueueView,
  overrides: Partial<ApprovalQueuePanelProps> = {}
): string {
  return renderToStaticMarkup(
    <ApprovalQueuePanel
      queue={queue}
      reviewHref={(planId) => `/govern/approvals/${planId}`}
      {...overrides}
    />
  );
}

describe("ApprovalQueuePanel", () => {
  it("lists workspace plans with a review link and keeps personal plans restricted to their owner", () => {
    const html = render({
      state: "ready",
      truncated: false,
      approvals: [
        {
          kind: "workspace",
          issuedAt,
          expiresAt,
          capabilityId: "hubspot.contacts.update",
          planId: "xpl_one",
          risk: "high",
        },
        { kind: "personal_hubspot", issuedAt, expiresAt },
      ],
    });
    expect(html).toContain("hubspot.contacts.update");
    expect(html).toContain('href="/govern/approvals/xpl_one"');
    expect(html).toContain("Review and decide · high risk");
    expect(html).toContain("Dec 4, 2026, 10:00 AM UTC");
    expect(html).toContain("Restricted");
    expect(html).toContain("Review restricted to the grant owner");
    expect(html).not.toContain("Showing the newest");
  });

  it("links a personal plan to its Workbench only when the host provides that destination", () => {
    const queue: ApprovalQueueView = {
      state: "ready",
      truncated: true,
      approvals: [{ kind: "personal_hubspot", issuedAt, expiresAt, work }],
    };
    expect(render(queue, { workHref: (ref) => `/twin?workId=${ref.workId}` })).toContain(
      'href="/twin?workId=work-1"'
    );
    expect(render(queue, { workHref: () => null })).toContain(
      "Review restricted to the grant owner"
    );
    expect(render(queue)).toContain("Showing the newest 50 matching plans.");
  });

  it("renders review links through the host's own link component", () => {
    const renderLink = ({ href, children }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="host">
        {children}
      </a>
    );
    const html = render(
      {
        state: "ready",
        truncated: false,
        approvals: [
          {
            kind: "workspace",
            issuedAt,
            expiresAt,
            capabilityId: "c",
            planId: "xpl_two",
            risk: "low",
          },
        ],
      },
      { renderLink }
    );
    expect(html).toContain('data-router="host"');
  });

  it("says so when Govern returns nothing, and never invents rows", () => {
    const html = render({ state: "ready", truncated: false, approvals: [] });
    expect(html).toContain("Govern returned no unexpired plans");
    expect(html).not.toContain("<table");
  });

  it("explains each state in which there is no queue to show", () => {
    expect(render({ state: "restricted" })).toContain("Owners and admins review this queue");
    expect(render({ state: "denied" })).toContain("Approval queue access denied");
    expect(render({ state: "unbound" })).toContain("Gateway ingress is required");
    expect(render({ state: "unavailable" })).toContain("Approval queue could not be loaded");
    for (const state of ["restricted", "denied", "unbound", "unavailable"] as const)
      expect(render({ state })).not.toContain("<table");
  });
});
