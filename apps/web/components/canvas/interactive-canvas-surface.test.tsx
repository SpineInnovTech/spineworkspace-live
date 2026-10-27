// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InteractiveCanvasSurface, type CanvasNode } from "./interactive-canvas-surface";
import type { CanvasStreamEvent } from "@/hooks/use-canvas-stream";

const stream = vi.hoisted(() => ({ listener: null as ((event: CanvasStreamEvent) => void) | null }));
vi.mock("@/hooks/use-canvas-stream", () => ({ useCanvasStream: (_domain: string, listener: (event: CanvasStreamEvent) => void) => { stream.listener = listener; return { status: "disconnected", isConnected: false, lastPing: null }; } }));
const nodes: CanvasNode[] = [{ id: "account-one", entityRef: "account-one", type: "entity", title: "Northstar account", description: "Authorized account context", x: 64, y: 64, status: "active", proposalsCount: 1 }];
const button = (name: string | RegExp) => screen.getByRole("button", { name }) as HTMLButtonElement;
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(() => { stream.listener = null; });

describe("Authorized interactive Canvas", () => {
  it("starts empty instead of filling the workspace with sample nodes", () => {
    render(<InteractiveCanvasSurface />);
    expect(screen.getByText(/No authorized entities in this canvas yet/)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Customer Zero Live Validation" })).toBeNull();
    expect(screen.getByText("0 Nodes")).toBeTruthy();
    expect(screen.getByText("Event transport unavailable")).toBeTruthy();
  });
  it("disables consequential controls unless an explicit handler is supplied", () => {
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    render(<InteractiveCanvasSurface initialNodes={nodes} />);
    for (const name of ["Store", "Ask", "Assign", "Approve (1)"]) {
      expect(button(name).disabled).toBe(true); fireEvent.click(button(name));
    }
    expect(request).not.toHaveBeenCalled();
    expect(screen.queryByText("completed")).toBeNull();
  });
  it("does not convert approval handler acknowledgement into a completed node", () => {
    const approve = vi.fn();
    render(<InteractiveCanvasSurface initialNodes={nodes} onApproveAction={approve} />);
    fireEvent.click(button("Approve (1)"));
    expect(approve).toHaveBeenCalledWith(nodes[0]);
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.queryByText("completed")).toBeNull();
    expect(button("Approve (1)").disabled).toBe(false);
  });
  it("uses stream data only to invalidate the authorized projection", () => {
    const onInvalidate = vi.fn();
    render(<InteractiveCanvasSurface initialNodes={nodes} onInvalidate={onInvalidate} />);
    act(() => {
      stream.listener?.({ type: "init", data: { status: "connected" }, timestamp: "now" });
      stream.listener?.({ type: "invalidation", data: { initial: true }, timestamp: "now" } as unknown as CanvasStreamEvent);
    });
    expect(onInvalidate).not.toHaveBeenCalled();
    act(() => {
      stream.listener?.({ type: "canvas_hydrate", data: { envelope: { nodes: [{ id: "other-tenant", title: "Injected account" }] } }, timestamp: "now" });
      stream.listener?.({ type: "node_update", data: { node: { id: "account-one", status: "completed" } }, timestamp: "now" });
    });
    expect(onInvalidate).toHaveBeenCalledTimes(2);
    act(() => stream.listener?.({ type: "invalidation", data: { initial: false }, timestamp: "now" }));
    expect(onInvalidate).toHaveBeenCalledTimes(3);
    expect(screen.queryByText("Injected account")).toBeNull();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.queryByText("completed")).toBeNull();
  });
  it("keeps selected entity controlled and emits deselection", () => {
    const onSelectEntity = vi.fn();
    const view = render(<InteractiveCanvasSurface initialNodes={nodes} selectedEntityId="account-one" onSelectEntity={onSelectEntity} />);
    fireEvent.click(button("Deselect"));
    expect(onSelectEntity).toHaveBeenCalledWith(null);
    view.rerender(<InteractiveCanvasSurface initialNodes={nodes} selectedEntityId={null} onSelectEntity={onSelectEntity} />);
    expect(screen.queryByRole("button", { name: "Deselect" })).toBeNull();
    fireEvent.mouseDown(screen.getByRole("heading", { name: "Northstar account" }).parentElement!);
    expect(onSelectEntity).toHaveBeenCalledWith("account-one");
  });
  it("labels new local nodes as drafts and removes them when authority scope changes", () => {
    const view = render(<InteractiveCanvasSurface initialNodes={nodes} scopeKey="tenant-one:workspace-one" />);
    fireEvent.click(button("Add Draft Node"));
    fireEvent.change(screen.getByPlaceholderText("E.g., Production Readiness Milestone"), { target: { value: "Local follow-up draft" } });
    fireEvent.click(button("Create Draft Node"));
    expect(screen.getByRole("heading", { name: "Local follow-up draft" })).toBeTruthy();
    expect(screen.getByText("draft")).toBeTruthy();
    view.rerender(<InteractiveCanvasSurface initialNodes={nodes} scopeKey="tenant-two:workspace-two" />);
    expect(screen.queryByRole("heading", { name: "Local follow-up draft" })).toBeNull();
    expect(screen.getByText("1 Nodes")).toBeTruthy();
  });
  it("preserves drafts across same-scope refresh while replacing source facts and removing revoked nodes", () => {
    const initial = [...nodes, { ...nodes[0], id: "revoked", entityRef: "revoked", title: "Revoked account" }];
    const view = render(<InteractiveCanvasSurface initialNodes={initial} scopeKey="tenant-one:workspace-one" />);
    fireEvent.click(button("Add Draft Node"));
    fireEvent.change(screen.getByPlaceholderText("E.g., Production Readiness Milestone"), { target: { value: "Keep local notes" } });
    fireEvent.click(button("Create Draft Node"));
    view.rerender(<InteractiveCanvasSurface initialNodes={[{ ...nodes[0], title: "Updated source account", status: "at-risk" }]} scopeKey="tenant-one:workspace-one" />);
    expect(screen.getByRole("heading", { name: "Keep local notes" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Updated source account" })).toBeTruthy();
    expect(screen.getByText("at-risk")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Revoked account" })).toBeNull();
    expect(screen.getByText("2 Nodes")).toBeTruthy();
  });
  it("keeps local draft selection editable without replacing controlled entity context", () => {
    const onSelectEntity = vi.fn();
    const view = render(<InteractiveCanvasSurface initialNodes={nodes} selectedEntityId="account-one" onSelectEntity={onSelectEntity} scopeKey="tenant-one:workspace-one" />);
    fireEvent.click(button("Add Draft Node"));
    fireEvent.change(screen.getByPlaceholderText("E.g., Production Readiness Milestone"), { target: { value: "Local canvas note" } });
    fireEvent.click(button("Create Draft Node"));
    expect(button("Remove").parentElement?.parentElement?.textContent).toContain("Local canvas note");
    expect(onSelectEntity).not.toHaveBeenCalled();
    view.rerender(<InteractiveCanvasSurface initialNodes={nodes} selectedEntityId="account-one" onSelectEntity={onSelectEntity} scopeKey="tenant-one:workspace-one" />);
    expect(button("Remove").parentElement?.parentElement?.textContent).toContain("Local canvas note");
    fireEvent.click(button("Deselect"));
    expect(onSelectEntity).not.toHaveBeenCalled();
    expect(button("Remove").parentElement?.parentElement?.textContent).toContain("Northstar account");
  });
  it("routes authorized entity references rather than local canvas node IDs", () => {
    const onSelectEntity = vi.fn();
    const linkedNodes = [{ ...nodes[0], id: "canvas-node-one" }];
    render(<InteractiveCanvasSurface initialNodes={linkedNodes} selectedEntityId={null} onSelectEntity={onSelectEntity} />);
    fireEvent.mouseDown(screen.getByRole("heading", { name: "Northstar account" }).parentElement!);
    expect(onSelectEntity).toHaveBeenCalledWith("account-one");
    expect(onSelectEntity).not.toHaveBeenCalledWith("canvas-node-one");
  });
  it("retains existing pan/zoom/reset controls", () => {
    render(<InteractiveCanvasSurface initialNodes={nodes} />);
    fireEvent.click(button("Zoom Out"));
    fireEvent.click(button("Zoom In"));
    fireEvent.click(button("Reset View"));
    expect(screen.getByRole("heading", { name: "Northstar account" })).toBeTruthy();
  });
});
