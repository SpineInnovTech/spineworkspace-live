// @vitest-environment jsdom

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import type { ViewerFacts } from "@/components/shell/console-shell";
import { TwinHomeView } from "./twin-home-view";

const viewer: ViewerFacts = {
  userId: "user-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "operator",
  platformOwner: false,
  environment: "development",
  via: "session",
  surface: "customer-platform",
};

const run: IntelligenceRunRecord = {
  runId: "run-1",
  workId: "work-1",
  tenantId: "tenant-a",
  principalId: "user-a",
  intent: "ask",
  question: "Which renewal needs evidence?",
  state: "completed",
  outcome: "answered",
  anchorIds: [],
  attempts: [],
  proposals: [],
  promptVersion: "twin-grounded-answer/1",
  policyVersion: "intelligence-run-policy/1",
  persistence: "durable",
  createdAt: "2026-11-13T12:00:00.000Z",
};

const onSelect = vi.fn();

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  onSelect.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function render(selected: IntelligenceRunRecord | null) {
  act(() => {
    root.render(
      <TwinHomeView
        viewer={viewer}
        links={[]}
        authorityPanel={null}
        runs={[run]}
        selected={selected}
        historyState="ready"
        historyMessage=""
        durability="durable"
        checkedAt="2026-11-13T12:05:00.000Z"
        question=""
        evidence=""
        contextRecord={null}
        businessContext={null}
        cursor={null}
        nextCursor={null}
        invalidCursor={false}
        filter="all"
        busy={false}
        permitted={false}
        submissionMessage=""
        uncertain={false}
        onQuestion={() => undefined}
        onEvidence={() => undefined}
        onContextRecord={() => undefined}
        onFilter={() => undefined}
        onSelect={onSelect}
        onRefresh={() => undefined}
        onSubmit={(event) => event.preventDefault()}
        onNewObjective={() => undefined}
      />
    );
  });
}

it("lists recent Twin runs in the shared table and opens the selected run", () => {
  render(run);
  expect(container.querySelector("#twin-objective-heading")?.className).toContain("font-display");
  const headers = [...container.querySelectorAll("th")].map((node) => node.textContent);
  expect(headers).toEqual(["Objective", "State", "Created"]);
  const row = container.querySelector("tr[data-selected]");
  expect(row?.textContent).toContain("Which renewal needs evidence?");
  expect(row?.textContent).toContain("Answer ready");
  act(() => {
    container.querySelector<HTMLButtonElement>('button[aria-label="Inspect run: Which renewal needs evidence?"]')?.click();
  });
  expect(onSelect).toHaveBeenCalledWith(run);
  const pressed = container.querySelector('[aria-label="Filter your recent Twin runs"] [aria-pressed="true"]');
  expect(pressed?.textContent).toBe("All recent");
  expect(pressed?.className).toContain("bg-primary");
});

it("uses the console title and body sizes", () => {
  const css = readFileSync(join(process.cwd(), "components/twin/twin-home.module.css"), "utf8");
  expect(css).toContain("font-size: 1.5rem");
  expect(css).toContain("font-size: 1.875rem");
  expect(css).not.toContain("clamp(24px");
  expect(css).not.toContain("font-size: 9px");
  expect(css).not.toContain("font-size: 10px");
  expect(css).not.toContain("font-size: 11px");
  expect(css).not.toContain("font-size: 13px");
  expect(css).not.toContain("font-size: 12px");
  expect(css).not.toContain("font-size: 14px");
  expect(css).not.toContain("font-size: 16px");
  expect(css).not.toContain("font-size: 24px");
  expect(css).not.toContain("font: 10px");
  expect(css).toContain(".metric span { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--muted-foreground); }");
  expect(css).toContain(".table.table th { height: auto; padding: 10px 8px; font-weight: 500; color: var(--muted-foreground); font-size: 0.75rem; }");
  expect(css).toContain(".scopeNote { display: flex; align-items: flex-start; gap: 7px; font-size: 0.875rem; line-height: 1.5rem;");
  expect(css).toContain(".sourceLine { display: flex; flex-wrap: wrap; gap: 7px 14px; border-top: 1px solid var(--border); padding-top: 11px; margin-top: 12px; font-size: 0.875rem; line-height: 1.5rem;");
  expect(css).toContain(".facts dt { color: var(--muted-foreground); font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.16em; line-height: 1.2; text-transform: uppercase; }");
  expect(css).toContain("font-size: 0.875rem");
  expect(css).toContain(".metric strong { font-family: var(--iw-font-mono), ui-monospace, monospace; font-size: 1.125rem; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; color: var(--foreground); }");
  expect(css).not.toContain("0 1px 3px 0 rgb(0 0 0 / 0.1)");
  expect(css).toContain("box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)");
});
