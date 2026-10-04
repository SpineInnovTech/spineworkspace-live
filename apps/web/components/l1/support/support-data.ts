/**
 * Support — Ticket-queue data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("ticket") — /api/v1/pipeline/entities?type=ticket
 * WRITE: Local-first. Mutations apply immediately, persist to a localStorage
 *        outbox, sync out to the gateway asynchronously. External tools stay
 *        eventually consistent; the queue never blocks on them.
 *
 * Field names mirror SupportTicket in packages/spine-schema (account-anchored).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import type { SpineLoad } from "@/lib/spine-business-context";

export type TicketStatus = "NEW" | "OPEN" | "PENDING" | "ON_HOLD" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface SupportTicketRecord {
  id: string;
  ticket_number: string;
  subject: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  severity: string | null;
  account_id: string | null;
  account_name?: string;
  assigned_to: string | null;
  sla_breached: boolean;
  sentiment: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TicketNote {
  id: string;
  ts: string;
  summary: string;
}

const OVERRIDES_KEY = "iw_support_local_v1";
const OUTBOX_KEY = "iw_support_outbox_v1";
const NOTES_KEY = "iw_support_notes_v1";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export interface TicketMutation {
  id: string;
  ticketId: string;
  patch: Partial<SupportTicketRecord>;
  ts: string;
  attempts: number;
}

export async function flushTicketOutbox(): Promise<{ synced: number; pending: number }> {
  const queue = readJSON<TicketMutation[]>(OUTBOX_KEY, []);
  if (queue.length === 0) return { synced: 0, pending: 0 };
  const remaining: TicketMutation[] = [];
  let synced = 0;
  for (const m of queue) {
    try {
      await apiFetch(`/api/v1/pipeline/entity/${m.ticketId}`, { method: "PATCH", body: m.patch }, `TicketSync(${m.ticketId})`);
      synced++;
    } catch {
      remaining.push({ ...m, attempts: m.attempts + 1 });
    }
  }
  writeJSON(OUTBOX_KEY, remaining);
  return { synced, pending: remaining.length };
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  NEW: "New",
  OPEN: "Open",
  PENDING: "Pending",
  ON_HOLD: "On hold",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export function ticketBadgeClass(status: TicketStatus): string {
  switch (status) {
    case "NEW":
      return "bg-primary/10 text-primary";
    case "OPEN":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "PENDING":
    case "ON_HOLD":
      return "bg-iw-gold-pale/70 text-iw-gold";
    case "RESOLVED":
      return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "CLOSED":
      return "bg-muted text-muted-foreground";
  }
}

export function priorityBadgeClass(priority: TicketPriority): string {
  switch (priority) {
    case "URGENT":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "HIGH":
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
    case "NORMAL":
      return "bg-muted text-muted-foreground";
    case "LOW":
      return "bg-muted/60 text-muted-foreground";
  }
}

export interface UseSupportResult {
  tickets: SupportTicketRecord[];
  isLoading: boolean;
  loadStatus: SpineLoad;
  error: string | null;
  pendingSync: number;
  updateTicket: (ticketId: string, patch: Partial<SupportTicketRecord>) => void;
  logNote: (ticketId: string, summary: string) => void;
  notesFor: (ticketId: string) => TicketNote[];
  refetch: () => void;
}

export function useSupportTickets(): UseSupportResult {
  const { data: remote, isLoading, loadStatus, error, refetch } =
    useSpineEntities<SupportTicketRecord>("ticket");
  const [overrides, setOverrides] = useState<Record<string, Partial<SupportTicketRecord>>>(() => readJSON(OVERRIDES_KEY, {}));
  const [notes, setNotes] = useState<Record<string, TicketNote[]>>(() => readJSON(NOTES_KEY, {}));
  const [pendingSync, setPendingSync] = useState(() => readJSON<TicketMutation[]>(OUTBOX_KEY, []).length);

  useEffect(() => {
    flushTicketOutbox().then((r) => setPendingSync(r.pending));
  }, []);

  const updateTicket = useCallback((ticketId: string, patch: Partial<SupportTicketRecord>) => {
    setOverrides((prev) => {
      const next = { ...prev, [ticketId]: { ...prev[ticketId], ...patch } };
      writeJSON(OVERRIDES_KEY, next);
      return next;
    });
    const queue = readJSON<TicketMutation[]>(OUTBOX_KEY, []);
    queue.push({ id: `${ticketId}-${Date.now()}`, ticketId, patch, ts: new Date().toISOString(), attempts: 0 });
    writeJSON(OUTBOX_KEY, queue);
    setPendingSync(queue.length);
    flushTicketOutbox().then((r) => setPendingSync(r.pending));
  }, []);

  const logNote = useCallback((ticketId: string, summary: string) => {
    const note: TicketNote = { id: `${ticketId}-n${Date.now()}`, ts: new Date().toISOString(), summary };
    setNotes((prev) => {
      const next = { ...prev, [ticketId]: [...(prev[ticketId] ?? []), note] };
      writeJSON(NOTES_KEY, next);
      return next;
    });
  }, []);

  const notesFor = useCallback((ticketId: string) => notes[ticketId] ?? [], [notes]);

  const tickets = useMemo(
    () => (remote ?? []).map((t) => ({ ...t, ...(overrides[t.id] ?? {}) })),
    [remote, overrides]
  );

  return {
    tickets,
    isLoading,
    loadStatus,
    error: error ? String(error) : null,
    pendingSync,
    updateTicket,
    logNote,
    notesFor,
    refetch: () => void refetch(),
  };
}
