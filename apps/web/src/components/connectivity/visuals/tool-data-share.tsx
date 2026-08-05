"use client";

/**
 * ToolDataShare — Visualizes how tools share data through the Spine.
 *
 * Read path:  Request → Spine Cache Check → (miss) Connector Fetch → Normalize → Store in Spine
 * Write path: Request → HandoffPackage → Governance Gate → Approval → Execute → Reconcile in Spine
 * Provenance: source_connector, source_record_id, lineage chain
 *
 * Design tokens: Forest (#1a3a2a / --iw-forest) · Paper (#f4f0e8 / --iw-paper)
 */

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Check,
  AlertTriangle,
  Database,
  FileText,
  Fingerprint,
  Globe,
  Layers,
  Lock,
  RefreshCw,
  Server,
  Shield,
  Eye,
  Workflow,
  Zap,
  Package,
  Activity,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/* ─── Design Token Constants ──────────────────────────────────────── */
const T = {
  forest: "var(--iw-forest)",
  forestMid: "var(--iw-forest-mid)",
  forestBright: "var(--iw-forest-bright)",
  paper: "var(--iw-paper)",
  paperWarm: "var(--iw-paper-warm)",
  paperDeep: "var(--iw-paper-deep)",
  ink: "var(--iw-ink)",
  inkMuted: "var(--iw-ink-muted)",
  inkGhost: "var(--iw-ink-ghost)",
  gold: "var(--iw-gold)",
  red: "var(--iw-red)",
  redPale: "var(--iw-red-pale)",
  rule: "var(--iw-rule)",
  ruleLight: "var(--iw-rule-light)",
} as const;

/* ─── Types ───────────────────────────────────────────────────────── */
type PathMode = "read" | "write";

interface FlowStep {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  status: "pending" | "active" | "complete" | "error";
  duration?: string;
  detail?: string;
}

interface LineageEntry {
  connector: string;
  action: "read" | "write" | "normalize";
  timestamp: string;
  recordId: string;
}

interface ProvenanceRecord {
  id: string;
  sourceConnector: string;
  sourceRecordId: string;
  normalizedAt: string;
  lineage: LineageEntry[];
  readCount: number;
  lastWriteAt?: string;
}

/* ─── Step Definitions ────────────────────────────────────────────── */

const READ_STEPS: FlowStep[] = [
  { id: "req", label: "Request", description: "Tool requests data from the shared substrate", icon: <Zap size={16} />, status: "pending", detail: "GET /spine/data/contact::abc123" },
  { id: "cache", label: "Spine Cache Check", description: "Adaptive Spine checks for cached entity", icon: <Database size={16} />, status: "pending", duration: "~12ms", detail: "Cache lookup by entity key + schema version" },
  { id: "fetch", label: "Connector Fetch", description: "On cache miss, fetches from source connector", icon: <Globe size={16} />, status: "pending", duration: "~340ms", detail: "OAuth-authenticated API call to source system" },
  { id: "norm", label: "Normalize", description: "Connector adapter normalizes to canonical schema", icon: <Layers size={16} />, status: "pending", duration: "~45ms", detail: "Maps source fields → IW canonical entity shape" },
  { id: "store", label: "Store in Spine", description: "Normalized entity persisted with provenance metadata", icon: <Server size={16} />, status: "pending", duration: "~18ms", detail: "Write to Spine with source_connector + record_id provenance" },
];

const WRITE_STEPS: FlowStep[] = [
  { id: "req", label: "Write Request", description: "Tool initiates a data mutation", icon: <FileText size={16} />, status: "pending", detail: "POST /spine/mutate/contact::abc123" },
  { id: "handoff", label: "HandoffPackage", description: "Mutation packaged with context, schema, and intent", icon: <Package size={16} />, status: "pending", detail: "Structured intent + target schema + current state diff" },
  { id: "gate", label: "Governance Gate", description: "Policy engine evaluates mutation against governance rules", icon: <Shield size={16} />, status: "pending", duration: "~80ms", detail: "Checks: field-level permissions, consent status, rate limits" },
  { id: "approve", label: "Approval", description: "Requires explicit user or Twin approval before execution", icon: <Lock size={16} />, status: "pending", detail: "User confirms or Twin recommends with rationale" },
  { id: "exec", label: "Execute", description: "Approved mutation applied to source system via connector", icon: <Zap size={16} />, status: "pending", duration: "~290ms", detail: "POST to source API with reconciliation token" },
  { id: "reconcile", label: "Reconcile", description: "Spine updates local state and records write provenance", icon: <RefreshCw size={16} />, status: "pending", duration: "~15ms", detail: "Update Spine cache + append lineage entry" },
];

const WRITE_DURATIONS = [200, 300, 400, 600, 450, 200];
const READ_DURATIONS = [200, 350, 500, 250, 200];

const PROVENANCE: ProvenanceRecord[] = [
  {
    id: "prov-001", sourceConnector: "salesforce", sourceRecordId: "sf-contact-8A4K92",
    normalizedAt: "2026-08-01T14:22:00Z", readCount: 14, lastWriteAt: "2026-08-01T15:10:00Z",
    lineage: [
      { connector: "salesforce", action: "read", timestamp: "2026-08-01T14:22:00Z", recordId: "sf-contact-8A4K92" },
      { connector: "salesforce", action: "normalize", timestamp: "2026-08-01T14:22:00Z", recordId: "iw-contact::001" },
      { connector: "hubspot", action: "write", timestamp: "2026-08-01T15:10:00Z", recordId: "hs-contact-9B3J71" },
      { connector: "salesforce", action: "read", timestamp: "2026-08-02T09:00:00Z", recordId: "sf-contact-8A4K92" },
    ],
  },
  {
    id: "prov-002", sourceConnector: "jira", sourceRecordId: "jira-PROJ-1234",
    normalizedAt: "2026-07-30T10:05:00Z", readCount: 7,
    lineage: [
      { connector: "jira", action: "read", timestamp: "2026-07-30T10:05:00Z", recordId: "jira-PROJ-1234" },
      { connector: "jira", action: "normalize", timestamp: "2026-07-30T10:05:00Z", recordId: "iw-task::042" },
      { connector: "github", action: "write", timestamp: "2026-07-30T11:30:00Z", recordId: "gh-issue-891" },
    ],
  },
  {
    id: "prov-003", sourceConnector: "notion", sourceRecordId: "notion-page-X7F2",
    normalizedAt: "2026-07-28T16:40:00Z", readCount: 22, lastWriteAt: "2026-08-01T12:15:00Z",
    lineage: [
      { connector: "notion", action: "read", timestamp: "2026-07-28T16:40:00Z", recordId: "notion-page-X7F2" },
      { connector: "notion", action: "normalize", timestamp: "2026-07-28T16:40:00Z", recordId: "iw-doc::017" },
    ],
  },
];

/* ─── Helper: action style ────────────────────────────────────────── */

function actionStyle(action: string) {
  if (action === "write") return { bg: "rgba(61,122,80,0.08)", color: T.forestBright, border: "rgba(61,122,80,0.2)" };
  if (action === "normalize") return { bg: "rgba(184,148,63,0.1)", color: T.gold, border: "rgba(184,148,63,0.2)" };
  return { bg: T.paperDeep, color: T.inkMuted, border: T.ruleLight };
}

/* ─── StepNode ────────────────────────────────────────────────────── */

const STATUS_STYLES = {
  pending: { bg: T.paperWarm, border: T.ruleLight, icon: T.inkGhost, ring: "transparent" },
  active: { bg: T.paper, border: T.forestMid, icon: T.forestBright, ring: T.forestBright },
  complete: { bg: "rgba(61,122,80,0.06)", border: T.forestBright, icon: T.forestBright, ring: T.forestBright },
  error: { bg: T.redPale, border: T.red, icon: T.red, ring: T.red },
};

function StepNode({ step, idx, isLast, animating }: { step: FlowStep; idx: number; isLast: boolean; animating: boolean }) {
  const s = STATUS_STYLES[step.status];
  return (
    <motion.div className="flex items-start gap-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08, duration: 0.3 }}>
      {/* Timeline */}
      <div className="flex flex-col items-center pt-1" style={{ minWidth: 32 }}>
        <div
          className="relative flex items-center justify-center rounded-full"
          style={{ width: 32, height: 32, background: s.bg, border: `2px solid ${s.border}`, boxShadow: step.status === "active" ? `0 0 0 3px ${s.ring}33` : "none" }}
        >
          <span style={{ color: s.icon }}>
            {step.status === "complete" ? <Check size={14} /> : step.status === "error" ? <AlertTriangle size={14} /> : step.icon}
          </span>
          {step.status === "active" && animating && (
            <motion.div className="absolute inset-0 rounded-full" style={{ border: `2px solid ${T.forestBright}` }}
              animate={{ scale: [1, 1.4], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} />
          )}
        </div>
        {!isLast && <div className="w-px flex-1 my-1" style={{ minHeight: 24, background: step.status === "complete" ? T.forestBright : T.ruleLight }} />}
      </div>
      {/* Content */}
      <div className="flex-1 pb-3">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm" style={{ color: step.status === "pending" ? T.inkMuted : T.ink }}>{step.label}</span>
          {step.duration && (
            <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0"
              style={{ borderColor: T.ruleLight, color: T.inkGhost, fontFamily: "var(--font-ibm-plex-mono)" }}>
              {step.duration}
            </Badge>
          )}
          {step.status === "active" && animating && (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
              <RefreshCw size={12} style={{ color: T.forestBright }} />
            </motion.div>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: T.inkMuted }}>{step.description}</p>
        {step.detail && step.status !== "pending" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            className="mt-1.5 px-2 py-1 rounded text-[11px] font-mono"
            style={{ background: T.paperDeep, color: T.inkMuted, border: `1px solid ${T.ruleLight}`, fontFamily: "var(--font-ibm-plex-mono)" }}>
            {step.detail}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/* ─── ConnectorBadge ──────────────────────────────────────────────── */

const CONNECTOR_COLORS: Record<string, { bg: string; text: string }> = {
  salesforce: { bg: "#e8f4fd", text: "#0176d3" },
  hubspot: { bg: "#fce8e6", text: "#ff7a59" },
  jira: { bg: "#e8f4fd", text: "#0052cc" },
  github: { bg: T.paperWarm, text: T.ink },
  notion: { bg: T.paperWarm, text: T.ink },
};

function ConnectorBadge({ name }: { name: string }) {
  const c = CONNECTOR_COLORS[name] || { bg: T.paperWarm, text: T.inkMuted };
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
      style={{ background: c.bg, color: c.text, fontFamily: "var(--font-ibm-plex-mono)" }}>
      <Globe size={10} />{name}
    </span>
  );
}

/* ─── ProvenanceRow ───────────────────────────────────────────────── */

function ProvenanceRow({ record, expanded, onToggle }: { record: ProvenanceRecord; expanded: boolean; onToggle: () => void }) {
  return (
    <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${T.ruleLight}` }}>
      <button onClick={onToggle} className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors"
        style={{ background: expanded ? T.paperWarm : T.paper }}>
        <Fingerprint size={14} style={{ color: T.forestBright, flexShrink: 0 }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <ConnectorBadge name={record.sourceConnector} />
            <span className="text-[11px] font-mono truncate" style={{ color: T.inkGhost, fontFamily: "var(--font-ibm-plex-mono)" }}>{record.sourceRecordId}</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-[10px]" style={{ color: T.inkGhost }}>{record.lineage.length} lineage events</span>
            <span className="text-[10px]" style={{ color: T.inkGhost }}>{record.readCount} reads</span>
            {record.lastWriteAt && <span className="text-[10px]" style={{ color: T.forestBright }}>last write: {new Date(record.lastWriteAt).toLocaleDateString()}</span>}
          </div>
        </div>
        <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronRight size={14} style={{ color: T.inkGhost }} />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="px-3 py-2.5 space-y-2" style={{ borderTop: `1px solid ${T.ruleLight}`, background: T.paperWarm }}>
              {/* Lineage chips */}
              <div className="flex items-center gap-1 flex-wrap">
                {record.lineage.map((e, i) => {
                  const s = actionStyle(e.action);
                  return (
                    <div key={i} className="flex items-center gap-1">
                      <div className="px-1.5 py-0.5 rounded text-[10px] font-mono flex items-center gap-1"
                        style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, fontFamily: "var(--font-ibm-plex-mono)" }}>
                        {e.action === "read" && <Eye size={9} />}
                        {e.action === "write" && <Zap size={9} />}
                        {e.action === "normalize" && <Workflow size={9} />}
                        {e.connector}:{e.action}
                      </div>
                      {i < record.lineage.length - 1 && <ArrowRight size={10} style={{ color: T.inkGhost }} />}
                    </div>
                  );
                })}
              </div>
              {/* Detail rows */}
              <div className="space-y-1.5 pt-1">
                {record.lineage.map((e, i) => {
                  const s = actionStyle(e.action);
                  return (
                    <div key={i} className="flex items-center gap-2 text-[10px] font-mono" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>
                      <span style={{ color: T.inkGhost, minWidth: 120 }}>{new Date(e.timestamp).toLocaleString()}</span>
                      <span className="px-1 rounded" style={{ background: s.bg, color: s.color }}>{e.action}</span>
                      <span style={{ color: T.inkMuted }}>{e.connector}</span>
                      <span style={{ color: T.inkGhost }}>→</span>
                      <span style={{ color: T.inkMuted }}>{e.recordId}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────── */

export default function ToolDataShare() {
  const [mode, setMode] = useState<PathMode>("read");
  const [steps, setSteps] = useState<FlowStep[]>(READ_STEPS.map((s) => ({ ...s, status: "pending" as const })));
  const [animating, setAnimating] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const stepsForMode = useMemo(() => (mode === "read" ? READ_STEPS : WRITE_STEPS), [mode]);

  const switchMode = (m: PathMode) => {
    setMode(m);
    setAnimating(false);
    setSteps(stepsForMode.map((s) => ({ ...s, status: "pending" as const })));
  };

  const simulate = async () => {
    if (animating) return;
    setAnimating(true);
    const fresh = stepsForMode.map((s) => ({ ...s, status: "pending" as const }));
    setSteps(fresh);
    const durations = mode === "read" ? READ_DURATIONS : WRITE_DURATIONS;

    for (let i = 0; i < stepsForMode.length; i++) {
      setSteps((prev) => prev.map((s, idx) => ({
        ...s, status: idx === i ? "active" : idx < i ? "complete" : "pending",
      })));
      await new Promise((r) => setTimeout(r, durations[i]));
    }
    setSteps((prev) => prev.map((s) => ({ ...s, status: "complete" })));
    setAnimating(false);
  };

  const completed = steps.filter((s) => s.status === "complete").length;

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6" style={{ fontFamily: "var(--font-instrument-sans)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: T.forest, fontFamily: "var(--font-dm-serif-display)" }}>
            Tool Data Share
          </h2>
          <p className="text-sm mt-1" style={{ color: T.inkMuted }}>
            How tools read and write shared data through the Adaptive Spine
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={simulate} disabled={animating} className="gap-1.5"
          style={{ borderColor: T.ruleLight, color: animating ? T.inkGhost : T.forestMid }}>
          {animating
            ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><RefreshCw size={14} /></motion.div>
            : <Activity size={14} />}
          {animating ? "Running…" : "Simulate"}
        </Button>
      </div>

      {/* Mode Toggle */}
      <div className="flex rounded-lg p-0.5" style={{ background: T.paperDeep, border: `1px solid ${T.ruleLight}` }}>
        {(["read", "write"] as PathMode[]).map((m) => (
          <button key={m} onClick={() => switchMode(m)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200"
            style={{ background: mode === m ? T.paper : "transparent", color: mode === m ? T.forest : T.inkMuted, boxShadow: mode === m ? "var(--wb-shadow-card)" : "none" }}>
            {m === "read" ? <Eye size={14} /> : <Zap size={14} />}
            {m === "read" ? "Read Path" : "Write Path"}
          </button>
        ))}
      </div>

      {/* Flow Card */}
      <Card style={{ border: `1px solid ${T.ruleLight}`, boxShadow: "var(--wb-shadow-card)" }}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: animating ? T.forestBright : T.rule }} />
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: T.inkGhost }}>
                {mode === "read" ? "Read Flow" : "Write Flow"} — {stepsForMode.length} steps
              </span>
            </div>
            {completed > 0 && (
              <Badge variant="outline" className="text-[10px] font-mono"
                style={{ borderColor: T.forestBright, color: T.forestBright, fontFamily: "var(--font-ibm-plex-mono)" }}>
                {completed}/{stepsForMode.length} complete
              </Badge>
            )}
          </div>

          {/* Info banner */}
          <div className="flex items-start gap-2.5 p-3 rounded-lg mb-5"
            style={{ background: mode === "read" ? "rgba(61,122,80,0.04)" : "rgba(184,148,63,0.06)",
              border: `1px solid ${mode === "read" ? "rgba(61,122,80,0.12)" : "rgba(184,148,63,0.15)"}` }}>
            {mode === "read"
              ? <Database size={16} style={{ color: T.forestBright, flexShrink: 0, marginTop: 1 }} />
              : <Shield size={16} style={{ color: T.gold, flexShrink: 0, marginTop: 1 }} />}
            <div>
              <p className="text-xs font-medium" style={{ color: T.ink }}>
                {mode === "read"
                  ? "Spine-First Read: Every read checks the Spine cache before fetching from the source connector."
                  : "Governed Write: Every mutation passes through HandoffPackage → Governance Gate → Approval before execution."}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: T.inkMuted }}>
                {mode === "read"
                  ? "On miss, the connector fetches, normalizes, and stores the result — building the cache for future reads."
                  : "The Spine never mutates without explicit approval. Lineage is always recorded."}
              </p>
            </div>
          </div>

          {/* Steps */}
          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {steps.map((step, i) => (
                <StepNode key={`${step.id}-${i}`} step={step} idx={i} isLast={i === steps.length - 1} animating={animating} />
              ))}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Provenance */}
      <Card style={{ border: `1px solid ${T.ruleLight}`, boxShadow: "var(--wb-shadow-card)" }}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Fingerprint size={16} style={{ color: T.forestBright }} />
              <h3 className="text-sm font-semibold" style={{ color: T.forest, fontFamily: "var(--font-dm-serif-display)" }}>
                Provenance Tracking
              </h3>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono"
              style={{ borderColor: T.ruleLight, color: T.inkGhost, fontFamily: "var(--font-ibm-plex-mono)" }}>
              {PROVENANCE.length} entities tracked
            </Badge>
          </div>
          <p className="text-xs mb-4" style={{ color: T.inkMuted }}>
            Every entity in the Spine carries provenance metadata — source connector, original record ID, and full lineage chain.
          </p>

          {/* Legend */}
          <div className="flex items-center gap-4 mb-4">
            {[{ l: "Read", c: T.inkMuted, bg: T.paperDeep }, { l: "Normalize", c: T.gold, bg: "rgba(184,148,63,0.1)" }, { l: "Write", c: T.forestBright, bg: "rgba(61,122,80,0.08)" }].map(({ l, c, bg }) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: bg, border: `1px solid ${c}` }} />
                <span className="text-[10px]" style={{ color: T.inkMuted }}>{l}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {PROVENANCE.map((rec) => (
              <ProvenanceRow key={rec.id} record={rec} expanded={expanded === rec.id} onToggle={() => setExpanded((p) => (p === rec.id ? null : rec.id))} />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Architecture note */}
      <div className="rounded-lg px-4 py-3 text-xs" style={{ background: T.paperDeep, color: T.inkMuted, border: `1px solid ${T.ruleLight}` }}>
        <p className="font-medium" style={{ color: T.ink }}>Architecture invariant</p>
        <p className="mt-0.5">
          The Spine is the single source of truth for shared entity state. Connectors never write directly to each other
          — all cross-tool mutations flow through the Spine's governance gate with a HandoffPackage. Provenance metadata
          is immutable once written; it tracks every entity back to its original source connector and record ID.
        </p>
      </div>
    </div>
  );
}
