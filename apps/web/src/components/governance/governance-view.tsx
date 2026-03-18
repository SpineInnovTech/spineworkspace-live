/**
 * Governance UI — Approval queues (Pending / Approved / Rejected) + Audit log.
 * Wired to BFF: getApprovalQueue, hitlAction, getApprovalHistory, getAuditLog.
 * See WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md Step 4.
 */
import { useState, useEffect, useCallback } from "react";
import {
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Loader2,
  AlertCircle,
  ChevronDown,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cognitive } from "../../lib/api-client";
import type { HITLApproval, AuditLogEntry } from "../../lib/api-client";

type TabId = "pending" | "approved" | "rejected" | "audit";

const TAB_CONFIG: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "pending", label: "Pending", icon: Clock },
  { id: "approved", label: "Approved", icon: CheckCircle },
  { id: "rejected", label: "Rejected", icon: XCircle },
  { id: "audit", label: "Audit log", icon: FileText },
];

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    if (diffMs < 60_000) return "Just now";
    if (diffMs < 3600_000) return `${Math.floor(diffMs / 60_000)}m ago`;
    if (diffMs < 86400_000) return `${Math.floor(diffMs / 3600_000)}h ago`;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

export function GovernanceView() {
  const [activeTab, setActiveTab] = useState<TabId>("pending");
  const [pending, setPending] = useState<HITLApproval[]>([]);
  const [approved, setApproved] = useState<HITLApproval[]>([]);
  const [rejected, setRejected] = useState<HITLApproval[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<Record<TabId, boolean>>({
    pending: true,
    approved: false,
    rejected: false,
    audit: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [modal, setModal] = useState<{
    action: HITLApproval;
    decision: "approve" | "deny";
    reason: string;
  } | null>(null);

  const loadPending = useCallback(async () => {
    setLoading((l) => ({ ...l, pending: true }));
    setError(null);
    try {
      const res = await cognitive.hitlQueue();
      setPending(res?.approvals ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load pending approvals");
      setPending([]);
    } finally {
      setLoading((l) => ({ ...l, pending: false }));
    }
  }, []);

  const loadApproved = useCallback(async () => {
    setLoading((l) => ({ ...l, approved: true }));
    setError(null);
    try {
      const res = await cognitive.approvalHistory({ status: "approved", limit: 50 });
      setApproved(res?.items ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load approved");
      setApproved([]);
    } finally {
      setLoading((l) => ({ ...l, approved: false }));
    }
  }, []);

  const loadRejected = useCallback(async () => {
    setLoading((l) => ({ ...l, rejected: true }));
    setError(null);
    try {
      const res = await cognitive.approvalHistory({ status: "denied", limit: 50 });
      setRejected(res?.items ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load rejected");
      setRejected([]);
    } finally {
      setLoading((l) => ({ ...l, rejected: false }));
    }
  }, []);

  const loadAudit = useCallback(async () => {
    setLoading((l) => ({ ...l, audit: true }));
    setError(null);
    try {
      const res = await cognitive.auditLog({ limit: 50 });
      setAuditEntries(res?.entries ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load audit log");
      setAuditEntries([]);
    } finally {
      setLoading((l) => ({ ...l, audit: false }));
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  useEffect(() => {
    if (activeTab === "approved") loadApproved();
    else if (activeTab === "rejected") loadRejected();
    else if (activeTab === "audit") loadAudit();
  }, [activeTab, loadApproved, loadRejected, loadAudit]);

  const handleApproveOrDeny = (action: HITLApproval, decision: "approve" | "deny") => {
    setModal({ action, decision, reason: "" });
  };

  const submitDecision = async () => {
    if (!modal) return;
    const { action, decision, reason } = modal;
    setActingId(action.id);
    try {
      await cognitive.hitlAction(action.id, decision, reason || undefined);
      setModal(null);
      await loadPending();
      if (decision === "approve") await loadApproved();
      else await loadRejected();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to submit decision");
    } finally {
      setActingId(null);
    }
  };

  const isLoading = loading[activeTab];

  return (
    <div
      className="p-4 sm:p-6 space-y-4 overflow-y-auto h-full"
      role="region"
      aria-label="Governance — Approval queues and audit log"
    >
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" aria-hidden />
          Governance
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          AI-generated actions pending your approval. Approve or reject, then review history and
          audit trail.
        </p>
      </div>

      {/* Tabs */}
      <div
        className="flex flex-wrap gap-1 p-0.5 bg-muted/50 rounded-lg"
        role="tablist"
        aria-label="Approval and audit tabs"
      >
        {TAB_CONFIG.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            id={`tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors min-h-[44px] min-w-[44px] touch-manipulation ${
              activeTab === id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50"
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden />
            {label}
            {id === "pending" && pending.length > 0 && (
              <span
                className="ml-0.5 text-xs px-1.5 py-0 rounded-full bg-[var(--iw-warning)]/20 text-[var(--iw-warning)] font-semibold"
                aria-label={`${pending.length} pending`}
              >
                {pending.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <div
          className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      {/* Pending panel */}
      <div
        id="panel-pending"
        role="tabpanel"
        aria-labelledby="tab-pending"
        hidden={activeTab !== "pending"}
        className="space-y-3"
      >
        {loading.pending ? (
          <div
            className="flex items-center justify-center py-12 text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="w-8 h-8 animate-spin mr-2" aria-hidden />
            <span>Loading pending approvals…</span>
          </div>
        ) : pending.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
            <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" aria-hidden />
            <p className="text-sm font-medium">No pending approvals</p>
            <p className="text-xs mt-1">
              When Think proposes an action that requires approval, it will appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3 list-none p-0 m-0">
            {pending.map((item) => (
              <li key={item.id} className="rounded-lg border border-border bg-card overflow-hidden">
                <div className="p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-[var(--iw-warning)]/20 text-[var(--iw-warning)]">
                      Pending
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.action_type ?? "ai_recommendation"}
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-2">
                    {item.payload?.title ?? item.payload?.description ?? "AI recommendation"}
                  </p>
                  {item.payload?.description &&
                    item.payload?.title !== item.payload?.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.payload.description}
                      </p>
                    )}
                  {item.payload?.entity_type && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Entity: {item.payload.entity_type}
                      {item.payload.entity_id
                        ? ` · ${String(item.payload.entity_id).slice(0, 8)}…`
                        : ""}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDate(item.created_at)}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => handleApproveOrDeny(item, "deny")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-destructive/30 text-destructive text-sm hover:bg-destructive/10 min-h-[44px] min-w-[44px] touch-manipulation"
                      aria-label={`Reject ${item.payload?.title ?? "recommendation"}`}
                    >
                      <XCircle className="w-4 h-4" aria-hidden /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveOrDeny(item, "approve")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--iw-success)] text-white text-sm hover:opacity-90 min-h-[44px] min-w-[44px] touch-manipulation"
                      aria-label={`Approve ${item.payload?.title ?? "recommendation"}`}
                    >
                      <CheckCircle className="w-4 h-4" aria-hidden /> Approve
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Approved panel */}
      <div
        id="panel-approved"
        role="tabpanel"
        aria-labelledby="tab-approved"
        hidden={activeTab !== "approved"}
        className="space-y-3"
      >
        {loading.approved ? (
          <div
            className="flex items-center justify-center py-12 text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="w-8 h-8 animate-spin mr-2" aria-hidden /> Loading…
          </div>
        ) : approved.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground text-sm">
            No approved actions yet.
          </div>
        ) : (
          <ul className="space-y-3 list-none p-0 m-0">
            {approved.map((item) => (
              <li key={item.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-[var(--iw-success)]/20 text-[var(--iw-success)]">
                    Approved
                  </span>
                  <span className="text-xs text-muted-foreground">{item.action_type ?? "—"}</span>
                </div>
                <p className="text-sm font-medium mt-2">
                  {item.payload?.title ?? item.payload?.description ?? "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(item.approved_at ?? item.created_at)} · by {item.approved_by ?? "—"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Rejected panel */}
      <div
        id="panel-rejected"
        role="tabpanel"
        aria-labelledby="tab-rejected"
        hidden={activeTab !== "rejected"}
        className="space-y-3"
      >
        {loading.rejected ? (
          <div
            className="flex items-center justify-center py-12 text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="w-8 h-8 animate-spin mr-2" aria-hidden /> Loading…
          </div>
        ) : rejected.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground text-sm">
            No rejected actions yet.
          </div>
        ) : (
          <ul className="space-y-3 list-none p-0 m-0">
            {rejected.map((item) => (
              <li key={item.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-destructive/20 text-destructive">
                    Rejected
                  </span>
                  <span className="text-xs text-muted-foreground">{item.action_type ?? "—"}</span>
                </div>
                <p className="text-sm font-medium mt-2">
                  {item.payload?.title ?? item.payload?.description ?? "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(item.approved_at ?? item.created_at)} · by {item.approved_by ?? "—"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Audit panel */}
      <div
        id="panel-audit"
        role="tabpanel"
        aria-labelledby="tab-audit"
        hidden={activeTab !== "audit"}
        className="space-y-3"
      >
        {loading.audit ? (
          <div
            className="flex items-center justify-center py-12 text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="w-8 h-8 animate-spin mr-2" aria-hidden /> Loading audit log…
          </div>
        ) : auditEntries.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground text-sm">
            No audit entries yet.
          </div>
        ) : (
          <ul className="space-y-2 list-none p-0 m-0">
            {auditEntries.map((entry, i) => (
              <li
                key={entry.id ?? i}
                className="rounded-lg border border-border bg-card px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
              >
                <span className="font-medium">{entry.action}</span>
                <span className="text-muted-foreground">{formatDate(entry.created_at)}</span>
                {entry.user_id && (
                  <span className="text-muted-foreground">
                    user {String(entry.user_id).slice(0, 8)}…
                  </span>
                )}
                {entry.entity_id && (
                  <span className="text-muted-foreground">
                    entity {String(entry.entity_id).slice(0, 8)}…
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Approve/Reject modal */}
      {modal && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50"
            aria-hidden
            onClick={() => setModal(null)}
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-[440px] bg-card border border-border rounded-xl shadow-xl p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-desc"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 id="modal-title" className="text-lg font-semibold flex items-center gap-2">
                {modal.decision === "approve" ? (
                  <CheckCircle className="w-5 h-5 text-[var(--iw-success)]" aria-hidden />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive" aria-hidden />
                )}
                {modal.decision === "approve" ? "Approve" : "Reject"} recommendation
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-2 rounded-md hover:bg-muted"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" aria-hidden />
              </button>
            </div>
            <p id="modal-desc" className="text-sm text-muted-foreground mb-3">
              {modal.action.payload?.title ??
                modal.action.payload?.description ??
                "AI recommendation"}
            </p>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              {modal.decision === "deny" ? "Reason for rejection (optional)" : "Note (optional)"}
            </label>
            <textarea
              value={modal.reason}
              onChange={(e) => setModal((m) => (m ? { ...m, reason: e.target.value } : null))}
              placeholder={
                modal.decision === "deny"
                  ? "e.g. Not relevant for this account"
                  : "e.g. Approved for rollout"
              }
              className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-primary/20"
              aria-label={modal.decision === "deny" ? "Reason for rejection" : "Approval note"}
            />
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="flex-1 py-2 rounded-md bg-muted text-sm font-medium hover:bg-muted/80 min-h-[44px] touch-manipulation"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitDecision}
                disabled={actingId === modal.action.id}
                className={`flex-1 py-2 rounded-md text-sm font-medium text-white min-h-[44px] touch-manipulation flex items-center justify-center gap-2 ${
                  modal.decision === "approve"
                    ? "bg-[var(--iw-success)] hover:opacity-90"
                    : "bg-destructive hover:opacity-90"
                } ${actingId === modal.action.id ? "opacity-70 cursor-wait" : ""}`}
              >
                {actingId === modal.action.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                ) : null}
                {modal.decision === "approve" ? "Confirm approval" : "Confirm rejection"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
