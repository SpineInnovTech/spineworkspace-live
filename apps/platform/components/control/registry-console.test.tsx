// @vitest-environment jsdom
import { webcrypto } from "node:crypto";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  registryDigest,
  type RegistryConsoleEvidence,
  type RegistryReview,
  type RegistryReviewCommand,
} from "@spineworkspace/contracts";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { RegistryConsole } from "./registry-console";
const viewer = { tenantId: "ops", workspaceId: "ws", userId: "operator" },
  scope = { tenantId: "ops", workspaceId: "ws", principalId: "operator" };
let container: HTMLDivElement,
  root: Root,
  data: RegistryConsoleEvidence,
  saved: RegistryReview | null,
  status: number,
  failedReceipt: boolean,
  posts: number;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("crypto", webcrypto);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  saved = null;
  status = 200;
  failedReceipt = false;
  posts = 0;
  const snapshot = {
    version: "registry-snapshot.v1" as const,
    scope,
    compiled: {
      owner: "configuration-compiler" as const,
      authority: "compiled" as const,
      environment: "test",
      envConfigSha: "a".repeat(64),
      effectiveConfigSha: "b".repeat(64),
      compilerVersion: "fixture",
      layers: ["config/base.yaml"],
      definitions: [
        {
          id: "actual-declaration",
          kind: "agent",
          version: "1",
          state: "declared",
          capabilityId: null,
          bindingId: null,
          transport: null,
        },
      ],
    },
    runtime: {
      owner: "integration-management" as const,
      sourceHash: "c".repeat(64),
      semantics: [],
      tools: [],
      routes: [],
      bindings: [],
      assets: [],
    },
    checks: [],
  };
  data = {
    version: "registry-console.v1",
    scope,
    authority: {
      role: "operator",
      grantedAt: "2026-01-01T00:00:00Z",
      grantedBy: "reviewed-admin",
      expiresAt: null,
    },
    snapshot,
    snapshotHash: await registryDigest(snapshot),
    observedAt: "2026-11-11T00:00:00Z",
    reviews: [],
    truncated: false,
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const boardScope = new Headers(init?.headers).get(BOARD_SCOPE_HEADER);
      if (status !== 200) return Response.json({}, { status });
      if (init?.method === "POST") {
        posts++;
        const command = JSON.parse(String(init.body)) as RegistryReviewCommand;
        saved = {
          id: "pcr_11111111-1111-4111-8111-111111111111",
          ...command,
          actorId: "operator",
          createdAt: new Date().toISOString(),
          evidence: {
            snapshotHash: command.snapshotHash,
            compiledHash: "b".repeat(64),
            runtimeHash: "c".repeat(64),
            validationHash: "d".repeat(64),
            observedAt: new Date().toISOString(),
            environment: "test",
            attentionCount: 0,
          },
        };
        return Response.json({
          scope: boardScope,
          accepted: true,
          reviewId: saved.id,
          requestKey: command.requestKey,
        });
      }
      if (url.includes("/reviews/"))
        return saved
          ? failedReceipt
            ? Response.json({}, { status: 503 })
            : Response.json({
                scope: boardScope,
                data: {
                  version: "registry-reviews.v1",
                  scope,
                  authority: data.authority,
                  records: [saved],
                  truncated: false,
                },
              })
          : Response.json({}, { status: 404 });
      return Response.json({ scope: boardScope, data });
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
const button = (name: string) => {
  const b = [...container.querySelectorAll("button")].find((v) => v.textContent === name);
  if (!b) throw new Error(`Missing ${name}: ${container.textContent}`);
  return b;
};
async function render(next = viewer) {
  await act(async () =>
    root.render(
      <BoardScopeProvider scope={next}>
        <RegistryConsole />
      </BoardScopeProvider>
    )
  );
  await vi.waitFor(async () => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(container.textContent).not.toContain("Reading authoritative registries");
  });
}
async function review() {
  await act(async () => button("Review snapshot").click());
  expect(container.querySelector("textarea")?.getAttribute("data-slot")).toBe("textarea");
  expect(container.querySelector("select")?.getAttribute("data-slot")).toBe("select");
  await act(async () => {
    const area = container.querySelector("textarea")!;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(
      area,
      "Inspected exact registry metadata"
    );
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
it("shows owner records and source links without fake fleet or execution readiness", async () => {
  await render();
  expect(container.textContent).toContain("actual-declaration");
  expect(container.textContent).toContain("not fleet totals");
  expect(container.querySelector('a[href="/capabilities"]')).not.toBeNull();
});
it("cancels review without mutation and confirms only after independent exact receipt", async () => {
  await render();
  await review();
  await act(async () => button("Cancel review").click());
  expect(posts).toBe(0);
  await review();
  await act(async () => button("Confirm inspection review").click());
  expect(posts).toBe(1);
  expect(container.textContent).toContain("Review saved and independently confirmed");
  expect(container.textContent).toContain("does not activate or authorize execution");
});
it("acknowledged review stays unconfirmed on failed readback; retries original receipt without second mutation", async () => {
  await render();
  await review();
  failedReceipt = true;
  await act(async () => button("Confirm inspection review").click());
  expect(posts).toBe(1);
  const key = saved?.requestKey;
  expect(container.textContent).toContain("Review unconfirmed");
  expect(container.textContent).not.toContain("actual-declaration");
  failedReceipt = false;
  await act(async () => button("Retry review confirmation").click());
  expect(posts).toBe(1);
  expect(saved?.requestKey).toBe(key);
  expect(container.textContent).toContain("Review saved and independently confirmed");
});
it.each([401, 403, 409, 503])(
  "hides stale owner data after HTTP%s and offers recovery",
  async (failure) => {
    await render();
    status = failure;
    await act(async () => button("Refresh registries").click());
    expect(container.textContent).not.toContain("actual-declaration");
    expect(container.textContent).toContain("Previous records are hidden");
  }
);
it("does not expose previous-workspace rows or a confirmation after scope changes", async () => {
  await render();
  await review();
  await act(async () => button("Confirm inspection review").click());
  await render({ ...viewer, workspaceId: "other" });
  expect(container.textContent).not.toContain("actual-declaration");
  expect(container.textContent).not.toContain("Review saved and independently confirmed");
});
it("observer can inspect but cannot start review", async () => {
  data.authority.role = "observer";
  await render();
  expect(container.textContent).toContain("actual-declaration");
  expect(
    [...container.querySelectorAll("button")].some((v) => v.textContent === "Review snapshot")
  ).toBe(false);
});
it("rejects hash inconsistent with displayed registry snapshot", async () => {
  data.snapshotHash = "f".repeat(64);
  await render();
  expect(container.textContent).toContain("Registry evidence unavailable");
  expect(container.textContent).not.toContain("actual-declaration");
});
it("allows a fresh review after a definite stale-snapshot refusal", async () => {
  await render();
  await review();
  status = 409;
  await act(async () => button("Confirm inspection review").click());
  expect(container.textContent).toContain("The registry changed before this review could be saved");
  expect(container.textContent).not.toContain("Retry review confirmation");
  status = 200;
  await act(async () => button("Refresh registries").click());
  await vi.waitFor(async () => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(button("Review snapshot").disabled).toBe(false);
  });
});
