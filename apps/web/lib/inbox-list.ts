/**
 * Maps an inbox.list payload into the workbench row shape.
 * Missing fields stay blank. Nothing here invents a sender, account, or Twin draft.
 */

import type { PreparedIntent } from "./capability/intent";
import { parseInboxAction } from "./inbox-action";

const INBOX_SOURCES = ["email", "slack", "signal", "approval", "handoff"] as const;
const INBOX_URGENCIES = ["urgent", "high", "normal", "low"] as const;
const ENTITY_TYPES = ["account", "deal", "contact"] as const;

export type InboxSource = (typeof INBOX_SOURCES)[number];
export type InboxUrgency = (typeof INBOX_URGENCIES)[number];
export type InboxListStatus = "all" | "unread" | "read";

export interface InboxListRow {
  id?: unknown;
  source?: unknown;
  sender?: unknown;
  subject?: unknown;
  preview?: unknown;
  fullContent?: unknown;
  starred?: unknown;
  timestamp?: unknown;
  urgency?: unknown;
  read?: unknown;
  linkedEntities?: unknown;
  governance_prepare?: unknown;
}

export interface MappedInboxItem {
  id: string;
  source: InboxSource;
  sender: string;
  senderInitials: string;
  senderRole: string;
  entity: string;
  entityType: "account" | "deal" | "contact" | "";
  subject: string;
  preview: string;
  timestamp: string;
  read: boolean;
  starred: boolean;
  urgency: InboxUrgency;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  extractedActions: { text: string; done: boolean }[];
  fullContent: string;
  governancePrepare: PreparedIntent | null;
  twinContext: {
    summary: string;
    draftReply: string;
    proposedAction: string;
    confidence: number;
  };
}

function isSource(value: unknown): value is InboxSource {
  return typeof value === "string" && (INBOX_SOURCES as readonly string[]).includes(value);
}

function isUrgency(value: unknown): value is InboxUrgency {
  return typeof value === "string" && (INBOX_URGENCIES as readonly string[]).includes(value);
}

function linkedEntities(value: unknown): MappedInboxItem["linkedEntities"] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as { id?: unknown; name?: unknown; type?: unknown };
    if (typeof row.id !== "string" || typeof row.name !== "string") return [];
    return [{ id: row.id, name: row.name, type: typeof row.type === "string" ? row.type : "" }];
  });
}

function initials(sender: string): string {
  const letters = sender
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
  return letters.slice(0, 2);
}

export function mapInboxListItem(
  item: InboxListRow,
  listStatus: InboxListStatus
): MappedInboxItem | null {
  if (typeof item.id !== "string" || item.id.length === 0) return null;
  if (typeof item.subject !== "string") return null;
  if (!isSource(item.source)) return null;

  const sender = typeof item.sender === "string" ? item.sender : "";
  const preview = typeof item.preview === "string" ? item.preview : "";
  const links = linkedEntities(item.linkedEntities);
  const first = links[0];
  const entityType =
    first && (ENTITY_TYPES as readonly string[]).includes(first.type.toLowerCase())
      ? (first.type.toLowerCase() as "account" | "deal" | "contact")
      : "";

  // Unread is explicit. The list filter "unread" means every returned row is unread.
  // Any other list without a read flag is not counted as unread.
  const read = typeof item.read === "boolean" ? item.read : listStatus !== "unread";

  const rawTwin = (item as { twinContext?: Record<string, unknown> }).twinContext;
  const twinContext = {
    summary: typeof rawTwin?.summary === "string" ? rawTwin.summary : "",
    draftReply: typeof rawTwin?.draftReply === "string" ? rawTwin.draftReply : "",
    proposedAction: typeof rawTwin?.proposedAction === "string" ? rawTwin.proposedAction : "",
    confidence: typeof rawTwin?.confidence === "number" ? rawTwin.confidence : 0,
  };

  return {
    id: item.id,
    source: item.source,
    sender,
    senderInitials: initials(sender),
    senderRole: sender,
    entity: first?.name ?? "",
    entityType,
    subject: item.subject,
    preview,
    timestamp: typeof item.timestamp === "string" ? item.timestamp : "",
    read,
    starred: item.starred === true,
    urgency: isUrgency(item.urgency) ? item.urgency : "normal",
    tags: [],
    linkedEntities: links,
    extractedActions: [],
    fullContent: typeof item.fullContent === "string" ? item.fullContent : preview,
    governancePrepare: parseInboxAction(item.governance_prepare),
    twinContext,
  };
}

export function mapInboxList(items: readonly InboxListRow[], listStatus: InboxListStatus): MappedInboxItem[] {
  return items.flatMap((item) => {
    const mapped = mapInboxListItem(item, listStatus);
    return mapped ? [mapped] : [];
  });
}
