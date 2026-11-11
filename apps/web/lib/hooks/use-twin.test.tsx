// @vitest-environment jsdom
import React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, expect, it, vi } from "vitest";
import { useTwinAnalysis, useTwinSignals } from "./use-twin";
const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", principalId: "person-a" };
const answer = { success: true, action: "ask", version: "workspace-twin-answer.v1", scope, response: "Owner answer", citations: [], canonicalAuthority: false };
const signals = (workspaceId = scope.workspaceId) => ({ success: true, action: "signals", version: "workspace-twin-signals.v1", scope: { ...scope, workspaceId }, source: "canonical_admission", observedAt: "2026-11-11T00:00:00Z", inferencePerformed: false, truncated: false, signals: [] });
afterEach(() => vi.unstubAllGlobals());
it("returns an actual answer and labels extra text as user supplied without inventing a proposal", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(answer)); vi.stubGlobal("fetch", fetch);
  const { result } = renderHook(() => useTwinAnalysis(scope));
  let value: unknown;
  await act(async () => { value = await result.current.analyze("Review", "My notes"); });
  expect(value).toMatchObject({ response: "Owner answer", canonicalAuthority: false });
  expect(value).not.toHaveProperty("proposal");
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ action: "analyze", query: "Review\n\nUser-supplied context (not canonical evidence):\nMy notes" });
  expect(fetch.mock.calls[0][1].headers["x-expected-workspace-id"]).toBe(scope.workspaceId);
});
it("makes no request without captured workspace scope", async () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  const { result } = renderHook(() => ({ analysis: useTwinAnalysis(), observations: useTwinSignals() }));
  await act(async () => { expect(await result.current.analysis.analyze("Review")).toBeNull(); });
  expect(fetch).not.toHaveBeenCalled(); expect(result.current.observations.evidence).toBeNull();
});
it("discards an answer when workspace selection changes during the request", async () => {
  let finish!: (response: Response) => void;
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(resolve => { finish = resolve; })));
  const { result, rerender } = renderHook(({ selected }) => useTwinAnalysis(selected), { initialProps: { selected: scope } });
  let pending!: Promise<unknown>;
  act(() => { pending = result.current.analyze("Review"); });
  rerender({ selected: { ...scope, workspaceId: "other" } });
  await act(async () => { finish(Response.json(answer)); expect(await pending).toBeNull(); });
  expect(result.current.isLoading).toBe(false);
});
it("keys observations by scope and hides prior data after denial or foreign readback", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(Response.json(signals())).mockResolvedValueOnce(Response.json(signals("foreign")));
  vi.stubGlobal("fetch", fetch);
  const wrapper = ({ children }: { children: React.ReactNode }) => <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>{children}</SWRConfig>;
  const { result, rerender } = renderHook(({ selected }) => useTwinSignals(selected), { wrapper, initialProps: { selected: scope } });
  await waitFor(() => expect(result.current.evidence?.source).toBe("canonical_admission"));
  expect(result.current.evidence?.inferencePerformed).toBe(false);
  rerender({ selected: { ...scope, workspaceId: "other" } });
  expect(result.current.evidence).toBeNull();
  await waitFor(() => expect(result.current.error).toBeDefined());
  expect(result.current.evidence).toBeNull(); expect(fetch).toHaveBeenCalledTimes(2);
});
