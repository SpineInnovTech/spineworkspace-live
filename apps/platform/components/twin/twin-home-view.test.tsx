// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import type { ViewerFacts } from "@/components/shell/console-shell";
import { TwinHomeView, type TwinHomeViewProps } from "./twin-home-view";

const viewer: ViewerFacts = {
  userId: "user-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "member",
  platformOwner: false,
  environment: "development",
  via: "session",
};

function run(extra: Partial<IntelligenceRunRecord> = {}): IntelligenceRunRecord {
  return {
    runId: "11111111-1111-4111-8111-111111111111",
    workId: "work-1",
    tenantId: "tenant-a",
    principalId: "user-a",
    workspaceId: "workspace-a",
    intent: "reasoning",
    question: "Summarize this evidence",
    state: "completed",
    outcome: "answered",
    anchorIds: ["user-evidence"],
    attempts: [],
    proposals: [{
      proposal: { summary: "Read the account note", capability: "crm.account.read", effect: "read" },
      disposition: "read_only_suggestion",
      note: "No execution follows from this suggestion.",
    }],
    promptVersion: "test/1",
    policyVersion: "test/1",
    persistence: "durable",
    createdAt: "2026-11-13T02:00:00.000Z",
    result: {
      status: "answered",
      answer: "A bounded answer.",
      claims: [{ text: "Cited fact", evidenceIds: ["ev-1"] }],
      uncertainty: "",
      proposals: [],
    },
    ...extra,
  };
}

function props(extra: Partial<TwinHomeViewProps> = {}): TwinHomeViewProps {
  return {
    viewer,
    links: [],
    authorityPanel: null,
    runs: [],
    selected: null,
    historyState: "ready",
    historyMessage: "",
    durability: "durable",
    checkedAt: "2026-11-13T02:01:00.000Z",
    question: "",
    evidence: "",
    contextRecord: null,
    businessContext: null,
    cursor: null,
    nextCursor: null,
    invalidCursor: false,
    filter: "all",
    busy: false,
    permitted: true,
    submissionMessage: "",
    uncertain: false,
    onQuestion: () => {},
    onEvidence: () => {},
    onContextRecord: () => {},
    onFilter: () => {},
    onSelect: () => {},
    onRefresh: () => {},
    onSubmit: (event) => event.preventDefault(),
    onNewObjective: () => {},
    ...extra,
  };
}

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(extra: Partial<TwinHomeViewProps> = {}) {
  await act(async () => {
    root.render(<TwinHomeView {...props(extra)} />);
  });
}

it("renders a selected run as a conversation thread", async () => {
  const record = run({ route: { routeId: "route-1", modelId: "fixture-model", providerId: "fixture", sourceKind: "configured", executionMode: "live" } });
  await render({ runs: [record], selected: record });
  const thread = container.querySelector("[data-thread='run']");
  expect(thread?.textContent).toContain("Summarize this evidence");
  expect(thread?.textContent).toContain("A bounded answer.");
  expect(container.textContent).toContain("fixture-model");
  expect(container.textContent).not.toContain("Model unavailable");
});

it("keeps denied history distinct from an empty window", async () => {
  await render({ historyState: "denied", permitted: false, durability: null, checkedAt: null });
  expect(container.querySelector("[data-history-state='denied']")?.textContent).toContain("History is not available with this access");
  expect(container.textContent).not.toContain("No runs for you in this history window");

  await render({ historyState: "ready", runs: [] });
  expect(container.querySelector("[data-history-state='ready']")?.textContent).toContain("No runs for you in this history window");
  expect(container.textContent).not.toContain("History is not available with this access");
});

it("labels a proposal as a suggestion and not an approval", async () => {
  const record = run();
  await render({ runs: [record], selected: record });
  const suggestions = container.querySelector("[data-proposal-state='suggestion']");
  expect(suggestions?.textContent).toContain("Read the account note");
  expect(suggestions?.textContent).toContain("Not an approval");
  expect(suggestions?.textContent?.toLowerCase()).not.toContain("approved");
});

it("selects a loaded chat and clears it for a new chat", async () => {
  const record = run();
  const selected: IntelligenceRunRecord[] = [];
  await render({
    runs: [record, run({ runId: "22222222-2222-4222-8222-222222222222", question: "Explain the blocked renewal", workId: "work-2" })],
    onSelect: (value) => selected.push(value as IntelligenceRunRecord),
  });
  const search = container.querySelector<HTMLInputElement>("input[placeholder='Search loaded chats']");
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(search, "renewal");
    search!.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(container.textContent).toContain("Explain the blocked renewal");
  expect(container.textContent).not.toContain("Summarize this evidence");
  const row = [...container.querySelectorAll("button")].find((button) => button.getAttribute("aria-label") === "Inspect run: Explain the blocked renewal");
  await act(async () => row!.click());
  expect(selected.at(-1)?.question).toBe("Explain the blocked renewal");
  const fresh = [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("New chat"));
  await act(async () => fresh!.click());
  expect(selected.at(-1)).toBeNull();
});

it("says the model is unavailable when a run has no route", async () => {
  const record = run();
  await render({ runs: [record], selected: record });
  expect(container.textContent).toContain("Model unavailable");
  expect(container.querySelector("a[href='/intelligence/routing']")).not.toBeNull();
});
