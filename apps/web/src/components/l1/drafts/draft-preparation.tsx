/**
 * Draft Preparation — §18.3 Spec Compliance
 *
 * Twin proactively prepares follow-up drafts for unresolved commitments.
 * Non-intrusive display, user reviews and edits, approves sending.
 */

import { useState } from "react";
import {
  Send,
  Edit3,
  X,
  Check,
  Mail,
  MessageSquare,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type DraftType = "email" | "slack" | "message" | "document";
export type DraftStatus = "draft" | "approved" | "sending" | "sent" | "rejected";

export interface DraftRecipient {
  name: string;
  email?: string;
  avatar?: string;
}

export interface DraftData {
  id: string;
  type: DraftType;
  subject?: string;
  body: string;
  recipients: DraftRecipient[];
  provider: string;
  context?: string;
  relatedEntity?: { type: string; name: string };
  status: DraftStatus;
  createdAt: Date;
}

export interface DraftPreparationProps {
  draft: DraftData;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (id: string, updatedBody: string) => void;
}

// ─── Provider Icons ──────────────────────────────────────────────────────────

const PROVIDER_ICONS: Record<DraftType, React.ReactNode> = {
  email: <Mail className="w-3.5 h-3.5" />,
  slack: <MessageSquare className="w-3.5 h-3.5" />,
  message: <Send className="w-3.5 h-3.5" />,
  document: <FileText className="w-3.5 h-3.5" />,
};

const STATUS_CONFIG: Record<
  DraftStatus,
  { label: string; color: string; bg: string }
> = {
  draft: { label: "Draft", color: "text-gray-600", bg: "bg-gray-100" },
  approved: { label: "Approved", color: "text-green-600", bg: "bg-green-100" },
  sending: { label: "Sending...", color: "text-blue-600", bg: "bg-blue-100" },
  sent: { label: "Sent", color: "text-green-600", bg: "bg-green-100" },
  rejected: { label: "Rejected", color: "text-red-600", bg: "bg-red-100" },
};

// ─── Component ───────────────────────────────────────────────────────────────

export function DraftPreparation({
  draft,
  onApprove,
  onReject,
  onEdit,
}: DraftPreparationProps) {
  const [editing, setEditing] = useState(false);
  const [editedBody, setEditedBody] = useState(draft.body);
  const [expanded, setExpanded] = useState(false);

  const statusConfig = STATUS_CONFIG[draft.status];

  const handleSaveEdit = () => {
    onEdit(draft.id, editedBody);
    setEditing(false);
  };

  return (
    <Card className="border-violet-200 bg-violet-50/30">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {PROVIDER_ICONS[draft.type]}
            <CardTitle className="text-sm">
              {draft.subject || `Draft ${draft.type}`}
            </CardTitle>
            <Badge
              variant="outline"
              className="text-[10px] border-violet-300 text-violet-600"
            >
              Twin Prepared
            </Badge>
          </div>
          <Badge className={cn("text-[10px]", statusConfig.color, statusConfig.bg)}>
            {statusConfig.label}
          </Badge>
        </div>

        {/* Recipients */}
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-xs text-muted-foreground">To:</span>
          <div className="flex items-center gap-1">
            {draft.recipients.map((r, i) => (
              <div key={i} className="flex items-center gap-1">
                <Avatar className="w-5 h-5">
                  <AvatarFallback className="text-[8px]">
                    {r.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs">{r.name}</span>
                {i < draft.recipients.length - 1 && (
                  <span className="text-xs text-muted-foreground">,</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Provider */}
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-xs text-muted-foreground">Via:</span>
          <Badge variant="secondary" className="text-[10px]">
            {draft.provider}
          </Badge>
          {draft.relatedEntity && (
            <>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">
                Re: {draft.relatedEntity.name}
              </span>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Body */}
        {editing ? (
          <div className="space-y-2">
            <Textarea
              value={editedBody}
              onChange={(e) => setEditedBody(e.target.value)}
              rows={6}
              className="text-sm"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveEdit}>
                <Check className="w-3 h-3 mr-1" />
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(false);
                  setEditedBody(draft.body);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Collapsible open={expanded} onOpenChange={setExpanded}>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {expanded ? draft.body : `${draft.body.slice(0, 150)}...`}
            </div>
            {draft.body.length > 150 && (
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 text-xs mt-1">
                  {expanded ? (
                    <>
                      <ChevronUp className="w-3 h-3 mr-1" /> Show less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3 mr-1" /> Show full draft
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            )}
          </Collapsible>
        )}

        {/* Actions */}
        {draft.status === "draft" && (
          <div className="flex items-center gap-2 pt-1">
            <Button
              size="sm"
              className="h-8"
              onClick={() => onApprove(draft.id)}
            >
              <Send className="w-3 h-3 mr-1" />
              Approve & Send
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8"
              onClick={() => setEditing(true)}
            >
              <Edit3 className="w-3 h-3 mr-1" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 text-red-500"
              onClick={() => onReject(draft.id)}
            >
              <X className="w-3 h-3 mr-1" />
              Discard
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
