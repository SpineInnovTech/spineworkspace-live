"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Bot,
  Brain,
  CheckCircle2,
  ChevronUp,
  FileSearch,
  GitBranch,
  Shield,
  Sparkles,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ContextPanel,
  CorrectRedoPanel,
  EvidencePanel,
  KnowledgePanel,
  PolicyPanel,
  ProactiveTwinPanel,
  SignalsPanel,
  SpinePanel,
  ThinkPanel,
  WorkflowsPanel,
} from "@/components/cognitive/panels";

type L2Surface =
  | "evidence"
  | "think"
  | "act"
  | "approvals"
  | "policies"
  | "correct"
  | "workflows"
  | "agents"
  | "twin"
  | "spine"
  | "context"
  | "knowledge"
  | "signals";

type DrawerHeight = "standard" | "deep" | "fullscreen";
type TriggerSource =
  | "keyboard"
  | "ui_click"
  | "signal"
  | "agent"
  | "evidence"
  | "approval"
  | "system";

interface OpenDrawerParams {
  trigger: TriggerSource;
  contextType?: string;
  contextId?: string;
  requestedSurface?: L2Surface;
  title?: string;
  confidence?: number;
  relatedContext?: string;
}

interface L2Intent {
  title: string;
  confidence: number;
  relatedContext: string;
  trigger: TriggerSource;
}

interface DrawerContextValue {
  isOpen: boolean;
  surface: L2Surface;
  height: DrawerHeight;
  contextId: string | null;
  contextType: string | null;
  intent: L2Intent;
  openDrawer: (params: OpenDrawerParams) => void;
  closeDrawer: () => void;
  setSurface: (surface: L2Surface) => void;
  setHeight: (height: DrawerHeight) => void;
}

const L2Context = createContext<DrawerContextValue | undefined>(undefined);

export function useL2Drawer() {
  const context = useContext(L2Context);
  if (!context) throw new Error("useL2Drawer must be used within L2DrawerProvider");
  return context;
}

const SURFACES: Array<{
  id: L2Surface;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "evidence", label: "Evidence", icon: FileSearch },
  { id: "think", label: "Think", icon: Brain },
  { id: "act", label: "Act", icon: Zap },
  { id: "approvals", label: "Approvals", icon: CheckCircle2 },
  { id: "policies", label: "Policies", icon: Shield },
  { id: "correct", label: "Correct / Redo", icon: Activity },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "agents", label: "Agent Colony", icon: Bot },
  { id: "twin", label: "Twin Signals", icon: Sparkles },
  { id: "spine", label: "Spine", icon: GitBranch },
  { id: "context", label: "Context", icon: Activity },
  { id: "knowledge", label: "Knowledge", icon: Brain },
  { id: "signals", label: "Signals", icon: Activity },
];

const HEIGHT_VARIANTS: Record<DrawerHeight, string> = {
  standard: "68vh",
  deep: "80vh",
  fullscreen: "96vh",
};

const DEFAULT_INTENT: L2Intent = {
  title: "Signal requires review",
  confidence: 82,
  relatedContext: "Current workspace entity",
  trigger: "system",
};

export function L2DrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [surface, setSurface] = useState<L2Surface>("evidence");
  const [height, setHeight] = useState<DrawerHeight>("standard");
  const [contextId, setContextId] = useState<string | null>(null);
  const [contextType, setContextType] = useState<string | null>(null);
  const [intent, setIntent] = useState<L2Intent>(DEFAULT_INTENT);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const closeDrawer = () => setIsOpen(false);

  const openDrawer = (params: OpenDrawerParams) => {
    if (params.requestedSurface) setSurface(params.requestedSurface);
    setContextId(params.contextId || "current");
    setContextType(params.contextType || "entity");
    setIntent({
      title: params.title || "Signal requires review",
      confidence: params.confidence ?? 82,
      relatedContext: params.relatedContext || "Current workspace entity",
      trigger: params.trigger,
    });
    setIsOpen(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        if (isOpen) {
          closeDrawer();
        } else {
          openDrawer({ trigger: "keyboard", requestedSurface: "evidence" });
        }
      }
      if (e.key === "Escape" && isOpen) closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const onOpenGeneric = () => openDrawer({ trigger: "ui_click", requestedSurface: "signals" });
    const onEvidenceOpen = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail || {};
      openDrawer({
        trigger: "evidence",
        requestedSurface: "evidence",
        contextId: String(detail.entityId || "current"),
        contextType: String(detail.entityType || "entity"),
        title: "Evidence needs verification",
        confidence: 90,
        relatedContext: String(detail.context || "Evidence chain"),
      });
    };
    const onCognitiveOpen = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail || {};
      const surfaceCandidate = String(detail.surface || "signals") as L2Surface;
      openDrawer({
        trigger: "signal",
        requestedSurface: SURFACES.some((s) => s.id === surfaceCandidate)
          ? surfaceCandidate
          : "signals",
        contextId: String(detail.entityId || detail.contextId || "current"),
        contextType: String(detail.entityType || "entity"),
        title: String(detail.title || "Cognitive review requested"),
        confidence: Number(detail.confidence || 78),
        relatedContext: String(detail.relatedContext || "Live workspace signal"),
      });
    };

    window.addEventListener("open-cognitive-layer", onOpenGeneric);
    window.addEventListener("iw:evidence:open", onEvidenceOpen as EventListener);
    window.addEventListener("iw:cognitive:open", onCognitiveOpen as EventListener);
    return () => {
      window.removeEventListener("open-cognitive-layer", onOpenGeneric);
      window.removeEventListener("iw:evidence:open", onEvidenceOpen as EventListener);
      window.removeEventListener("iw:cognitive:open", onCognitiveOpen as EventListener);
    };
  }, []);

  const onTouchStart = (e: React.TouchEvent) => setTouchStartY(e.touches[0]?.clientY ?? null);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const delta = (e.changedTouches[0]?.clientY ?? 0) - touchStartY;
    if (delta > 80) closeDrawer();
    setTouchStartY(null);
  };

  const activeSurface = useMemo(() => SURFACES.find((s) => s.id === surface), [surface]);

  const contextValue: DrawerContextValue = {
    isOpen,
    surface,
    height,
    contextId,
    contextType,
    intent,
    openDrawer,
    closeDrawer,
    setSurface,
    setHeight,
  };

  return (
    <L2Context.Provider value={contextValue}>
      {children}

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="l2-closed-bar"
            className="fixed bottom-0 left-0 right-0 h-8 text-white flex items-center justify-center gap-2 z-[900]"
            style={{
              background: "var(--iw-bg-tertiary)",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              borderTop: "1px solid var(--iw-border)",
              boxShadow: "0 -4px 20px rgba(0,0,0,0.3)",
            }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={() => openDrawer({ trigger: "ui_click", requestedSurface: "signals" })}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">Cognitive Drawer (Layer 2) · ⌘J</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/20 z-[895]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
            />
            <motion.div
              key="l2-drawer"
              className="fixed left-0 right-0 bottom-0 z-[900] rounded-t-2xl overflow-hidden"
              style={{
                background: "var(--iw-bg-secondary)",
                borderTop: "1px solid var(--iw-border)",
                boxShadow: "0 -10px 40px rgba(0,0,0,0.5)",
              }}
              initial={{ y: "100%" }}
              animate={{ y: 0, height: HEIGHT_VARIANTS[height] }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div className="h-full flex flex-col">
                {/* Header (Figma: L2 drawer header) */}
                <div
                  className="px-6 py-4 border-b"
                  style={{ borderColor: "var(--iw-border)", background: "var(--iw-bg-secondary)" }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{contextType || "entity"}</Badge>
                        <Badge variant="outline">Confidence: {intent.confidence}%</Badge>
                        <Badge variant="outline">Source: {intent.trigger}</Badge>
                      </div>
                      <h2 className="text-lg font-semibold">{intent.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        Related context: {intent.relatedContext} {contextId ? `· ${contextId}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        className="w-56 h-8 text-xs"
                        placeholder="Search evidence / reasoning..."
                        aria-label="Search cognitive drawer"
                      />
                      <div className="hidden md:flex items-center gap-1">
                        <Button
                          variant={height === "standard" ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => setHeight("standard")}
                        >
                          68vh
                        </Button>
                        <Button
                          variant={height === "deep" ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => setHeight("deep")}
                        >
                          80vh
                        </Button>
                        <Button
                          variant={height === "fullscreen" ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => setHeight("fullscreen")}
                        >
                          96vh
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={closeDrawer}
                        aria-label="Close cognitive drawer"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Surface tabs (Figma: Signals | Think | Evidence tabs) */}
                <div
                  className="px-4 py-2 border-b overflow-x-auto"
                  style={{ borderColor: "var(--iw-border)" }}
                >
                  <div className="flex items-center gap-1 min-w-max">
                    {SURFACES.map((tab) => {
                      const Icon = tab.icon;
                      const active = tab.id === surface;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setSurface(tab.id)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                            active
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main panel */}
                <ScrollArea className="flex-1">
                  <div className="p-6">
                    <div className="mb-4">
                      <h3 className="text-base font-semibold">{activeSurface?.label}</h3>
                      <p className="text-xs text-muted-foreground">
                        Layer 2 surface for evidence, reasoning, proposals, and governed execution.
                      </p>
                    </div>
                    <SurfaceContent
                      surface={surface}
                      entityType={contextType || undefined}
                      entityId={contextId || undefined}
                      onCloseAfterApproval={closeDrawer}
                    />
                  </div>
                </ScrollArea>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </L2Context.Provider>
  );
}

function SurfaceContent({
  surface,
  entityType,
  entityId,
  onCloseAfterApproval,
}: {
  surface: L2Surface;
  entityType?: string;
  entityId?: string;
  onCloseAfterApproval: () => void;
}) {
  switch (surface) {
    case "evidence":
      return <EvidencePanel entityType={entityType} entityId={entityId} />;
    case "think":
      return <ThinkPanel entityType={entityType} entityId={entityId} />;
    case "act":
      return <ActSurface />;
    case "approvals":
      return <ApprovalsSurface onCloseAfterApproval={onCloseAfterApproval} />;
    case "policies":
      return <PolicyPanel entityType={entityType} entityId={entityId} />;
    case "correct":
      return <CorrectRedoPanel entityType={entityType} entityId={entityId} />;
    case "workflows":
      return <WorkflowsPanel entityType={entityType} entityId={entityId} />;
    case "agents":
      return <AgentColonySurface />;
    case "twin":
      return <ProactiveTwinPanel entityType={entityType} entityId={entityId} />;
    case "spine":
      return <SpinePanel entityType={entityType} entityId={entityId} />;
    case "context":
      return <ContextPanel entityType={entityType} entityId={entityId} />;
    case "knowledge":
      return <KnowledgePanel entityType={entityType} entityId={entityId} />;
    case "signals":
      return <SignalsPanel entityType={entityType} entityId={entityId} />;
    default:
      return null;
  }
}

function ActSurface() {
  const proposals = [
    {
      title: "Schedule executive alignment meeting",
      outcome: "Recover engagement before renewal date",
      tools: "Calendar, CRM, Email",
      risk: "low",
      impact: "High",
    },
    {
      title: "Assign technical review task",
      outcome: "Resolve adoption blockers",
      tools: "Task manager, Slack",
      risk: "low",
      impact: "Medium",
    },
    {
      title: "Send renewal preparation email",
      outcome: "Align stakeholders on next steps",
      tools: "Email",
      risk: "medium",
      impact: "High",
    },
  ];
  return (
    <div className="space-y-3">
      {proposals.map((proposal) => (
        <div key={proposal.title} className="iw-intelligence-card p-4">
          <p className="font-medium">{proposal.title}</p>
          <p className="text-sm text-muted-foreground mt-1">Expected outcome: {proposal.outcome}</p>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <Badge variant="outline">Tools: {proposal.tools}</Badge>
            <Badge variant="outline">Risk: {proposal.risk}</Badge>
            <Badge variant="secondary">Impact: {proposal.impact}</Badge>
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">
        Actions are proposals only and do not execute automatically.
      </p>
    </div>
  );
}

function ApprovalsSurface({ onCloseAfterApproval }: { onCloseAfterApproval: () => void }) {
  const [status, setStatus] = useState<"idle" | "approved" | "rejected" | "escalated">("idle");
  const complete = (next: "approved" | "rejected" | "escalated") => {
    setStatus(next);
    if (next === "approved") {
      setTimeout(() => onCloseAfterApproval(), 500);
    }
  };
  return (
    <div className="space-y-4">
      <div className="iw-intelligence-card p-4 space-y-2">
        <p className="font-medium">Approval Required: Renewal Risk Mitigation</p>
        <p className="text-sm text-muted-foreground">Affected systems: CRM, Email, Task Manager</p>
        <p className="text-sm text-muted-foreground">RBAC scope: Manager or above</p>
        <p className="text-sm text-muted-foreground">Audit trace: `APR-2026-00412`</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => complete("approved")}>Approve</Button>
        <Button variant="destructive" onClick={() => complete("rejected")}>
          Reject
        </Button>
        <Button variant="secondary" onClick={() => complete("escalated")}>
          Escalate
        </Button>
        <Button variant="outline">Edit Action</Button>
      </div>
      {status !== "idle" && (
        <Badge
          variant={
            status === "approved" ? "default" : status === "rejected" ? "destructive" : "secondary"
          }
        >
          Decision logged: {status}
        </Badge>
      )}
    </div>
  );
}

function AgentColonySurface() {
  const agents = [
    {
      name: "Risk Agent",
      read: "CRM + Support + Meetings",
      proposed: "Renewal risk intervention",
      canExecute: "Tasks + Notifications",
    },
    {
      name: "Revenue Agent",
      read: "Pipeline + Forecast",
      proposed: "Deal recovery actions",
      canExecute: "CRM updates (approved)",
    },
    {
      name: "Workflow Agent",
      read: "Historical automations",
      proposed: "Renewal risk workflow",
      canExecute: "Workflow orchestration",
    },
    {
      name: "Email Agent",
      read: "Templates + context",
      proposed: "Stakeholder outreach draft",
      canExecute: "Send email (approved)",
    },
  ];
  return (
    <div className="space-y-3">
      {agents.map((agent) => (
        <div key={agent.name} className="iw-intelligence-card p-4">
          <p className="font-medium">{agent.name}</p>
          <p className="text-sm text-muted-foreground mt-1">Read: {agent.read}</p>
          <p className="text-sm text-muted-foreground">Proposed: {agent.proposed}</p>
          <p className="text-sm text-muted-foreground">Can execute: {agent.canExecute}</p>
        </div>
      ))}
    </div>
  );
}
