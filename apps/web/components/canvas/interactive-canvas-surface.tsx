"use client";

// Interactive Canvas Surface — spatial working surface for the Work section.
// Renders JSONB projections from the ActiveContextBundle as interactive nodes.
// Supports initiative, insight, decision, task, and entity node types.
// From tools we extract context and business context — canvas visualizes that context spatially.

import { useState, useRef, useCallback, type MouseEvent } from "react";
import {
  Sparkles,
  Plus,
  ZoomIn,
  ZoomOut,
  Maximize2, 
  Brain, 
  Database, 
  Send,
  Workflow,
  ShieldCheck,  
  Trash2} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { canvasNodesFromContextEnvelope } from "@/components/projections/canvas-nodes-from-payload";

export interface CanvasNode {
  id: string;
  type: "initiative" | "insight" | "decision" | "task" | "entity";
  title: string;
  description: string;
  x: number;
  y: number;
  status?: "active" | "completed" | "at-risk" | "draft" | "failed";
  tags?: string[];
  entityRef?: string;
  connections?: string[]; // IDs of target nodes
  proposalsCount?: number;
  lastError?: string;
}

export interface InteractiveCanvasSurfaceProps {
  initialNodes?: CanvasNode[];
  domain?: string;
  title?: string;
  onStoreInSpine?: (node: CanvasNode) => void;
  onAskTwin?: (node: CanvasNode, prompt?: string) => void;
  onAssignTwin?: (node: CanvasNode, objective?: string) => void;
  onApproveAction?: (node: CanvasNode) => void;
  className?: string;
}

const DEFAULT_NODES: CanvasNode[] = [
  {
    id: "node-1",
    type: "initiative",
    title: "Customer Zero Live Validation",
    description:
      "End-to-end dogfooding of the Spine Operational Fabric across all internal departments.",
    x: 80,
    y: 100,
    status: "active",
    tags: ["P0", "GTM", "Dogfooding"],
    connections: ["node-2", "node-3"],
    proposalsCount: 1,
  },
  {
    id: "node-2",
    type: "insight",
    title: "Cross-Department Memory Sync",
    description:
      "Account Success and RevOps signals automatically shared without manual CRM synchronization.",
    x: 480,
    y: 80,
    status: "completed",
    tags: ["Intelligence", "Spine D1"],
    connections: ["node-4"],
  },
  {
    id: "node-3",
    type: "decision",
    title: "Sole-Writer Canonical Authority",
    description:
      "All consequential mutations must pass through Governance and CanonicalSpineWriter.",
    x: 480,
    y: 320,
    status: "active",
    tags: ["Governance", "Architecture"],
    connections: ["node-4"],
  },
  {
    id: "node-4",
    type: "task",
    title: "Hermes Autonomous Dispatch",
    description:
      "Execute pre-approved action packages via vendor-neutral connectors with cryptographic signatures.",
    x: 880,
    y: 200,
    status: "active",
    tags: ["Execution", "Hermes"],
    proposalsCount: 2,
  },
];

import { useCanvasStream, type CanvasStreamEvent } from "@/hooks/use-canvas-stream";

export function InteractiveCanvasSurface({
  initialNodes = DEFAULT_NODES,
  domain = "workbench",
  title = "Interactive Operational Canvas",
  onStoreInSpine,
  onAskTwin,
  onAssignTwin,
  onApproveAction,
  className,
}: InteractiveCanvasSurfaceProps) {
  const [nodes, setNodes] = useState<CanvasNode[]>(initialNodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [newNodeTitle, setNewNodeTitle] = useState("");
  const [newNodeType, setNewNodeType] = useState<CanvasNode["type"]>("initiative");
  const [newNodeDesc, setNewNodeDesc] = useState("");
  const [activeInlineAction, setActiveInlineAction] = useState<"ask" | "assign" | null>(null);
  const [inlineInput, setInlineInput] = useState("");

  const handleStreamEvent = useCallback((event: CanvasStreamEvent) => {
    if (event.type === "signal" && event.data?.nodeId) {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === event.data.nodeId ? { ...n, status: event.data.status || "at-risk" } : n
        )
      );
    } else if (event.type === "proposal" && event.data?.nodeId) {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === event.data.nodeId ? { ...n, proposalsCount: (n.proposalsCount || 0) + 1 } : n
        )
      );
    } else if (event.type === "canvas_hydrate" && event.data?.envelope) {
      const hydrated = canvasNodesFromContextEnvelope(event.data.envelope);
      if (hydrated.length > 0) {
        setNodes(hydrated);
      }
    } else if (event.type === "node_update" && event.data?.node) {
      setNodes((prev) =>
        prev.map((n) => (n.id === event.data.node.id ? { ...n, ...event.data.node } : n))
      );
    }
  }, []);


  const { status: streamStatus, isConnected: isStreamConnected, lastPing: _lastPing } = useCanvasStream(domain, handleStreamEvent);

  // Default Four-Button Handlers calling /api/twin
  const defaultStoreInSpine = async (node: CanvasNode) => {
    if (onStoreInSpine) {
      onStoreInSpine(node);
      return;
    }
    try {
      await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "store",
          entity: { id: node.id, title: node.title, description: node.description, domain },
        }),
      });
      setNodes((prev) => prev.map((n) => (n.id === node.id ? { ...n, status: "active" } : n)));
    } catch (e) {
      console.error("Store in Spine failed:", e);
    }
  };

  const defaultAskTwin = async (node: CanvasNode, prompt?: string) => {
    if (onAskTwin) {
      onAskTwin(node, prompt);
      return;
    }
    try {
      const res = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ask",
          prompt: prompt || `Analyze ${node.title}`,
          context: { nodeId: node.id, title: node.title, domain },
        }),
      });
      const data = (await res.json()) as any;
      if (data.response) {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === node.id
              ? { ...n, description: `${node.description}\n\n[Twin Insight]: ${data.response}` }
              : n
          )
        );
      }
    } catch (e) {
      console.error("Ask your Twin failed:", e);
    }
  };

  const defaultAssignTwin = async (node: CanvasNode, objective?: string) => {
    if (onAssignTwin) {
      onAssignTwin(node, objective);
      return;
    }
    try {
      await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign",
          prompt: objective || `Execute objective for ${node.title}`,
          context: { nodeId: node.id, title: node.title, domain },
        }),
      });
      setNodes((prev) =>
        prev.map((n) =>
          n.id === node.id ? { ...n, proposalsCount: (n.proposalsCount || 0) + 1 } : n
        )
      );
    } catch (e) {
      console.error("Assign your Twin failed:", e);
    }
  };

  const defaultApproveAction = async (node: CanvasNode) => {
    if (onApproveAction) {
      onApproveAction(node);
      return;
    }
    try {
      const response = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          proposal: { nodeId: node.id, title: node.title },
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        success?: boolean;
      } | null;
      if (!response.ok || payload?.error || payload?.success === false) {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === node.id ? { ...n, status: "failed", lastError: payload?.error ?? "approve_failed" } : n
          )
        );
        return;
      }
      setNodes((prev) =>
        prev.map((n) => (n.id === node.id ? { ...n, proposalsCount: 0, status: "completed" } : n))
      );
    } catch (e) {
      console.error("Approve Twin's Action failed:", e);
      setNodes((prev) =>
        prev.map((n) =>
          n.id === node.id
            ? { ...n, status: "failed", lastError: e instanceof Error ? e.message : "approve_failed" }
            : n
        )
      );
    }
  };

  const canvasRef = useRef<HTMLDivElement>(null);
  const startPanRef = useRef({ x: 0, y: 0 });

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // Zoom handlers
  const handleZoomIn = () => setScale((s) => Math.min(s + 0.15, 2));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.15, 0.5));
  const handleResetZoom = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  // Pan handlers
  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).tagName === "svg") {
      setIsPanning(true);
      startPanRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isPanning) {
      setPan({
        x: e.clientX - startPanRef.current.x,
        y: e.clientY - startPanRef.current.y,
      });
    } else if (draggedNodeId) {
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;

      const newX = (e.clientX - canvasRect.left - pan.x) / scale - dragOffset.x;
      const newY = (e.clientY - canvasRect.top - pan.y) / scale - dragOffset.y;

      setNodes((prev) =>
        prev.map((node) => (node.id === draggedNodeId ? { ...node, x: newX, y: newY } : node))
      );
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  const handleNodeDragStart = (e: MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggedNodeId(nodeId);

    const node = nodes.find((n) => n.id === nodeId);
    if (!node || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - canvasRect.left - pan.x) / scale;
    const mouseY = (e.clientY - canvasRect.top - pan.y) / scale;

    setDragOffset({
      x: mouseX - node.x,
      y: mouseY - node.y,
    });
  };

  const handleAddNode = () => {
    if (!newNodeTitle.trim()) return;
    const newNode: CanvasNode = {
      id: `node-${Date.now()}`,
      type: newNodeType,
      title: newNodeTitle,
      description: newNodeDesc || "Created in Interactive Operational Canvas",
      x: 200 - pan.x / scale,
      y: 200 - pan.y / scale,
      status: "active",
      tags: [domain, newNodeType],
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    setIsAddingNode(false);
    setNewNodeTitle("");
    setNewNodeDesc("");
  };

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const filteredNodes = nodes.filter((node) => {
    if (activeFilter === "all") return true;
    return node.type === activeFilter;
  });

  const nodeColor = (type: CanvasNode["type"]) => {
    switch (type) {
      case "initiative":
        return "border-purple-500/40 bg-purple-500/5 text-purple-600 dark:text-purple-300";
      case "insight":
        return "border-blue-500/40 bg-blue-500/5 text-blue-600 dark:text-blue-300";
      case "decision":
        return "border-emerald-500/40 bg-emerald-500/5 text-emerald-600 dark:text-emerald-300";
      case "task":
        return "border-amber-500/40 bg-amber-500/5 text-amber-600 dark:text-amber-300";
      case "entity":
        return "border-indigo-500/40 bg-indigo-500/5 text-indigo-600 dark:text-indigo-300";
    }
  };

  return (
    <div
      className={cn(
        "relative flex h-[750px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background shadow-xs",
        className
      )}
    >
      {/* Top Toolbar */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-background/95 px-4 py-2.5 backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Workflow className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isStreamConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                )}
              />
              <span role="status">{isStreamConnected ? "Live updates connected" : streamStatus === "connecting" ? "Connecting live updates…" : "Live updates unavailable"}</span>
              <span>•</span>
              <span className="font-mono">{nodes.length} Nodes</span>
            </div>
          </div>
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-muted/30 p-0.5 text-xs">
          {(["all", "initiative", "insight", "decision", "task"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium capitalize transition",
                activeFilter === filter
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1 text-xs"
            onClick={() => setIsAddingNode(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Node
          </Button>
          <div className="h-4 w-px bg-border mx-1" />
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={handleZoomIn}
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={handleZoomOut}
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={handleResetZoom}
            title="Reset View"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Canvas Workspace */}
      <div
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="relative flex-1 cursor-grab active:cursor-grabbing overflow-hidden bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px]"
      >
        {/* Transform Container */}
        <div
          className="absolute inset-0 origin-top-left transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          }}
        >
          {/* SVG Connection Lines */}
          <svg className="absolute inset-0 h-[2000px] w-[3000px] pointer-events-none">
            {nodes.map((node) => {
              if (!node.connections || node.connections.length === 0) return null;
              return node.connections.map((targetId) => {
                const target = nodes.find((n) => n.id === targetId);
                if (!target) return null;

                const startX = node.x + 240; // right edge of node
                const startY = node.y + 70; // center height of node
                const endX = target.x; // left edge of target
                const endY = target.y + 70;

                const dx = Math.max(Math.abs(endX - startX) * 0.5, 40);
                const pathData = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;

                return (
                  <g key={`${node.id}-${targetId}`}>
                    <path
                      d={pathData}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="text-border/80 dark:text-border"
                    />
                    <circle cx={endX} cy={endY} r="3.5" className="fill-primary" />
                  </g>
                );
              });
            })}
          </svg>

          {/* Render Nodes */}
          {filteredNodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleNodeDragStart(e, node.id)}
                className={cn(
                  "absolute w-72 rounded-xl border bg-card p-4 shadow-md transition-shadow cursor-pointer select-none",
                  nodeColor(node.type),
                  isSelected
                    ? "ring-2 ring-primary ring-offset-2 border-primary"
                    : "hover:border-primary/50"
                )}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                }}
              >
                {/* Node Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                    {node.type}
                  </span>
                  {node.status && (
                    <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                      {node.status}
                    </Badge>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-foreground leading-snug mb-1">
                  {node.title}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                  {node.description}
                </p>

                {/* Tags */}
                {node.tags && node.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {node.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-muted/60 px-1.5 py-0.5 text-[9px] font-mono text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* INLINE OODA FOUR-BUTTON ACTION BAR ON EVERY NODE */}
                <div className="mt-2 border-t border-border/40 pt-2.5 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    title="Store in Spine (Digital Memory)"
                    className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-muted/50 px-1.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onStoreInSpine) onStoreInSpine(node);
                      else defaultStoreInSpine(node);
                    }}
                  >
                    <Database className="h-3 w-3 text-purple-500" />
                    Store
                  </button>

                  <button
                    type="button"
                    title="Ask Your Twin (Ground in context)"
                    className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-muted/50 px-1.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                      setActiveInlineAction("ask");
                    }}
                  >
                    <Brain className="h-3 w-3 text-blue-500" />
                    Ask
                  </button>

                  <button
                    type="button"
                    title="Assign Your Twin (Delegate task)"
                    className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-muted/50 px-1.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                      setActiveInlineAction("assign");
                    }}
                  >
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    Assign
                  </button>

                  <button
                    type="button"
                    title="Approve Twin Action"
                    disabled={!node.proposalsCount}
                    className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-muted/50 px-1.5 text-[10px] font-medium text-foreground hover:bg-emerald-500/10 disabled:opacity-40 disabled:hover:bg-muted/50 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onApproveAction) onApproveAction(node);
                      else defaultApproveAction(node);
                    }}
                  >
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    {node.proposalsCount ? `Approve (${node.proposalsCount})` : "Approve"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspector Drawer / Inline Action Panel */}
      {selectedNode && (
        <div className="border-t border-border bg-card/95 p-3 px-4 backdrop-blur-xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-xs uppercase font-mono">
              {selectedNode.type}
            </Badge>
            <span className="font-semibold text-foreground">{selectedNode.title}</span>
            <span className="text-muted-foreground hidden sm:inline">
              • {selectedNode.description}
            </span>
          </div>

          {activeInlineAction ? (
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <input
                type="text"
                className="h-8 flex-1 rounded-md border bg-background px-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder={
                  activeInlineAction === "ask"
                    ? `Ask your Twin about "${selectedNode.title}"...`
                    : `Assign your Twin task for "${selectedNode.title}"...`
                }
                value={inlineInput}
                onChange={(e) => setInlineInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && inlineInput.trim()) {
                    if (activeInlineAction === "ask") {
                      if (onAskTwin) onAskTwin(selectedNode, inlineInput);
                      else defaultAskTwin(selectedNode, inlineInput);
                    } else {
                      if (onAssignTwin) onAssignTwin(selectedNode, inlineInput);
                      else defaultAssignTwin(selectedNode, inlineInput);
                    }
                    setInlineInput("");
                    setActiveInlineAction(null);
                  }
                }}
              />
              <Button
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => {
                  if (inlineInput.trim()) {
                    if (activeInlineAction === "ask") {
                      if (onAskTwin) onAskTwin(selectedNode, inlineInput);
                      else defaultAskTwin(selectedNode, inlineInput);
                    } else {
                      if (onAssignTwin) onAssignTwin(selectedNode, inlineInput);
                      else defaultAssignTwin(selectedNode, inlineInput);
                    }
                    setInlineInput("");
                    setActiveInlineAction(null);
                  }
                }}
              >
                <Send className="h-3 w-3" />
                Submit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs"
                onClick={() => setActiveInlineAction(null)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-destructive hover:bg-destructive/10"
                onClick={() => handleDeleteNode(selectedNode.id)}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Remove
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => setSelectedNodeId(null)}
              >
                Deselect
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Add Node Dialog */}
      {isAddingNode && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border bg-card p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-semibold text-foreground">
                Add Operational Canvas Node
              </h3>
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => setIsAddingNode(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-foreground">Node Type</label>
                <select
                  className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring capitalize"
                  value={newNodeType}
                  onChange={(e) => setNewNodeType(e.target.value as CanvasNode["type"])}
                >
                  <option value="initiative">Initiative / Objective</option>
                  <option value="insight">Insight / Signal</option>
                  <option value="decision">Decision / Architecture</option>
                  <option value="task">Task / Hermes Workflow</option>
                  <option value="entity">Entity (Account / Deal)</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-foreground">Title</label>
                <input
                  type="text"
                  className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  placeholder="E.g., Production Readiness Milestone"
                  value={newNodeTitle}
                  onChange={(e) => setNewNodeTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="font-medium text-foreground">Description & Context</label>
                <textarea
                  rows={3}
                  className="w-full mt-1 rounded-md border bg-background p-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  placeholder="Context, known constraints, evidence, and success criteria..."
                  value={newNodeDesc}
                  onChange={(e) => setNewNodeDesc(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button size="sm" variant="ghost" onClick={() => setIsAddingNode(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleAddNode}>
                Create Node
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
