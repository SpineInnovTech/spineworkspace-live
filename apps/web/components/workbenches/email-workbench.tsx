"use client";

// Email Workbench — multi-provider inbox from the Common sidebar.
// User never leaves Workbench for Gmail/Outlook — reply, forward, CRM-link all happen here.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useInboxList } from "@/lib/spine-network/hooks";
import {
  Archive,
  CornerDownLeft,
  CornerUpRight,
  Forward,
  Inbox,
  Link2,
  Mail,
  MoreHorizontal,
  Paperclip,
  Send,
  Tag,
  Trash2,
  X,
} from "lucide-react";

type EmailFolder = "inbox" | "sent" | "archive" | "starred" | "spam";

interface EmailMessage {
  id: string;
  from: string;
  fromInitials: string;
  to: string[];
  subject: string;
  preview: string;
  timestamp: string;
  date: string;
  source: string;
  body: string;
  linkedEntities: { id: string; name: string; type: string }[];
}

const FOLDERS: { key: EmailFolder; label: string }[] = [
  { key: "inbox", label: "Inbox" },
  { key: "starred", label: "Starred" },
  { key: "sent", label: "Sent" },
  { key: "archive", label: "Archive" },
  { key: "spam", label: "Spam" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

function looksLikeEmailSource(source: string) {
  const normalized = source.toLowerCase();
  return (
    normalized === "email" ||
    normalized.includes("mail") ||
    normalized.includes("gmail") ||
    normalized.includes("outlook")
  );
}

function EmailDetail({ email, onClose }: { email: EmailMessage; onClose: () => void }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground">{email.subject}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {email.source} · {email.date}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-shrink-0 items-center gap-1 border-b border-border px-4 py-2">
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => setReplyOpen((value) => !value)}
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
          Reply
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <CornerUpRight className="h-3.5 w-3.5" />
          Reply All
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Forward className="h-3.5 w-3.5" />
          Forward
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
        <div className="flex-1" />
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {email.linkedEntities.length > 0 && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked entities
            </p>
            <div className="flex flex-wrap gap-1.5">
              {email.linkedEntities.map((entity) => (
                <button
                  key={entity.id}
                  className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2.5 py-1 text-xs hover:bg-muted"
                >
                  <Link2 className="h-3 w-3 text-muted-foreground" />
                  <span className="font-medium">{entity.name}</span>
                  <span className="text-muted-foreground">· {entity.type}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Thread · 1 message
          </p>
          <div className="rounded-lg border border-border bg-background">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                {email.fromInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{email.from}</p>
                <p className="text-xs text-muted-foreground">{email.source}</p>
              </div>
              <span className="flex-shrink-0 text-xs text-muted-foreground">{email.timestamp}</span>
            </div>
            <div className="border-t border-border px-4 py-3">
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {email.body}
              </p>
            </div>
          </div>
        </div>

        {replyOpen && (
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Reply to {email.from}</p>
            <Textarea
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              className="min-h-[120px] resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0"
              placeholder="Write your reply..."
            />
            <p className="mt-2 text-[11px] text-muted-foreground">
              Reply sending is not yet connected for this surface.
            </p>
            <Separator className="my-2" />
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled>
                  <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled>
                  <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setReplyOpen(false)}
                  className="text-xs"
                >
                  Discard
                </Button>
                <Button size="sm" className="gap-1.5 text-xs" disabled>
                  <Send className="h-3.5 w-3.5" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        )}
        <div className="h-4" />
      </div>
    </div>
  );
}

export function EmailWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [activeFolder, setActiveFolder] = useState<EmailFolder>("inbox");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: inboxData, isLoading } = useInboxList(
    {
      status: "all",
      limit: 50,
      offset: 0,
    },
    { revalidate: false }
  );

  const emails = useMemo<EmailMessage[]>(() => {
    return inboxData.items
      .filter((item) => looksLikeEmailSource(item.source || ""))
      .map((item) => ({
        id: item.id,
        from: item.sender || "Unknown sender",
        fromInitials: getInitials(item.sender || "Unknown sender"),
        to: [],
        subject: item.subject || "Untitled email",
        preview: item.preview || "",
        timestamp: item.timestamp || "",
        date: item.timestamp || "",
        source: item.source || "Email",
        body: item.preview || "No message body is available yet.",
        linkedEntities: item.linkedEntities || [],
      }));
  }, [inboxData.items]);

  const folderEmails = activeFolder === "inbox" ? emails : [];

  useEffect(() => {
    if (folderEmails.length === 0) {
      if (selectedId !== null) {
        setSelectedId(null);
      }
      return;
    }

    if (!selectedId || !folderEmails.some((email) => email.id === selectedId)) {
      setSelectedId(folderEmails[0].id);
    }
  }, [folderEmails, selectedId]);

  const selectedEmail = folderEmails.find((email) => email.id === selectedId) ?? null;
  const emptyFolderLabel = FOLDERS.find((folder) => folder.key === activeFolder)?.label ?? "Email";

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Email"]}
      title="Email"
      description="Your email threads and linked workspace context."
      entity="message"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["Inbox", "Starred", "Sent", "Archive"]}
      selected={
        selectedEmail
          ? {
              id: selectedEmail.id,
              title: selectedEmail.subject,
              type: "email",
              subtitle: selectedEmail.source,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex w-[180px] flex-shrink-0 flex-col border-r border-border bg-card/50 py-3">
          <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Folders
          </p>
          {FOLDERS.map((folder) => (
            <button
              key={folder.key}
              onClick={() => {
                setActiveFolder(folder.key);
                setSelectedId(null);
              }}
              className={cn(
                "mx-2 flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm transition-colors",
                activeFolder === folder.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span>{folder.label}</span>
            </button>
          ))}
        </div>

        <div className="flex w-[340px] flex-shrink-0 flex-col border-r border-border">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <p className="text-sm font-medium capitalize">{activeFolder}</p>
            <span className="text-xs text-muted-foreground">{folderEmails.length} threads</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <Mail className="h-8 w-8 animate-pulse text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">Loading emails…</p>
              </div>
            ) : folderEmails.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No {emptyFolderLabel.toLowerCase()} emails yet</p>
                <p className="max-w-[220px] text-xs text-muted-foreground/70">
                  {activeFolder === "inbox"
                    ? "Emails will appear here once your email connector is linked."
                    : "This folder will populate once email folder syncing is connected."}
                </p>
              </div>
            ) : (
              folderEmails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => setSelectedId(email.id)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors",
                    selectedId === email.id ? "bg-accent" : "hover:bg-muted/50"
                  )}
                >
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {email.fromInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-sm font-medium">{email.from}</p>
                      <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                        {email.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-foreground">
                      {email.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{email.preview}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 overflow-hidden">
          {selectedEmail ? (
            <EmailDetail email={selectedEmail} onClose={() => setSelectedId(null)} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No email selected</p>
              <p className="max-w-sm text-xs text-muted-foreground/70">
                Choose an email from the list once messages are available on this surface.
              </p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
