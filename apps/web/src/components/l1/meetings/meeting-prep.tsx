/**
 * Meeting Preparation — §9.3, §18.4 Spec Compliance
 *
 * Twin auto-prepares meeting briefs when: meeting approaching,
 * relevant context exists, user has access, preparation permitted,
 * source freshness sufficient.
 *
 * Brief includes: purpose, relationship summary, changes since last
 * interaction, unresolved commitments, risks, suggested questions,
 * relevant evidence. Labeled as AI-prepared, fully editable.
 */

import { useState, useEffect } from "react";
import {
  Calendar,
  Users,
  FileText,
  AlertTriangle,
  HelpCircle,
  Link2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Save,
  Edit3,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface MeetingParticipant {
  name: string;
  role?: string;
  email?: string;
  linkedContextId?: string;
}

export interface MeetingData {
  id: string;
  title: string;
  datetime: Date;
  participants: MeetingParticipant[];
  linkedContexts?: { id: string; type: string; name: string }[];
  calendarSource?: string;
}

export interface MeetingBrief {
  purpose: string;
  relationshipSummary: string;
  changesSinceLastInteraction: string[];
  unresolvedCommitments: string[];
  risks: string[];
  suggestedQuestions: string[];
  relevantEvidence: { title: string; source: string; url?: string }[];
}

export interface MeetingPrepProps {
  meeting: MeetingData;
  brief: MeetingBrief | null;
  isLoading?: boolean;
  onSave?: (updatedBrief: MeetingBrief) => void;
  onRefresh?: () => void;
}

// ─── Brief Section Component ─────────────────────────────────────────────────

function BriefSection({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-left">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">{title}</span>
        </div>
        {open ? (
          <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </CollapsibleTrigger>
      <CollapsibleContent className="pb-3">{children}</CollapsibleContent>
    </Collapsible>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function MeetingPrep({
  meeting,
  brief,
  isLoading = false,
  onSave,
  onRefresh,
}: MeetingPrepProps) {
  const [editing, setEditing] = useState(false);
  const [editedBrief, setEditedBrief] = useState<MeetingBrief | null>(null);

  useEffect(() => {
    if (brief) setEditedBrief({ ...brief });
  }, [brief]);

  const activeBrief = editedBrief || brief;

  const handleSave = () => {
    if (activeBrief) {
      onSave?.(activeBrief);
      setEditing(false);
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });

  return (
    <Card className="border-violet-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-500" />
              {meeting.title}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {formatDate(meeting.datetime)} at {formatTime(meeting.datetime)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-violet-300 text-violet-600 text-[10px]"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Prepared
            </Badge>
            {brief && !editing && (
              <Button variant="ghost" size="sm" className="h-7" onClick={() => setEditing(true)}>
                <Edit3 className="w-3 h-3 mr-1" />
                Edit
              </Button>
            )}
            {editing && (
              <Button size="sm" className="h-7" onClick={handleSave}>
                <Save className="w-3 h-3 mr-1" />
                Save
              </Button>
            )}
          </div>
        </div>

        {/* Participants */}
        <div className="flex items-center gap-1.5 mt-2">
          <Users className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {meeting.participants.map((p) => p.name).join(", ")}
          </span>
        </div>

        {/* Linked Contexts */}
        {meeting.linkedContexts && meeting.linkedContexts.length > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            <Link2 className="w-3 h-3 text-muted-foreground" />
            <div className="flex gap-1 flex-wrap">
              {meeting.linkedContexts.map((ctx) => (
                <Badge key={ctx.id} variant="secondary" className="text-[10px]">
                  {ctx.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-violet-500 mr-2" />
            <span className="text-sm text-muted-foreground">Twin is preparing your brief...</span>
          </div>
        ) : !activeBrief ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No brief available. Twin will prepare one when the meeting approaches.
          </div>
        ) : (
          <div className="space-y-1">
            {/* Purpose */}
            <BriefSection title="Purpose" icon={<FileText className="w-3.5 h-3.5 text-violet-500" />}>
              {editing ? (
                <Textarea
                  value={activeBrief.purpose}
                  onChange={(e) =>
                    setEditedBrief((prev) =>
                      prev ? { ...prev, purpose: e.target.value } : prev
                    )
                  }
                  rows={3}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{activeBrief.purpose}</p>
              )}
            </BriefSection>

            {/* Relationship Summary */}
            <BriefSection
              title="Relationship Summary"
              icon={<Users className="w-3.5 h-3.5 text-violet-500" />}
            >
              {editing ? (
                <Textarea
                  value={activeBrief.relationshipSummary}
                  onChange={(e) =>
                    setEditedBrief((prev) =>
                      prev ? { ...prev, relationshipSummary: e.target.value } : prev
                    )
                  }
                  rows={3}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {activeBrief.relationshipSummary}
                </p>
              )}
            </BriefSection>

            {/* Changes Since Last Interaction */}
            <BriefSection
              title="Changes Since Last Interaction"
              icon={<AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
            >
              {activeBrief.changesSinceLastInteraction.length === 0 ? (
                <p className="text-xs text-muted-foreground">No recent changes</p>
              ) : (
                <ul className="space-y-1">
                  {activeBrief.changesSinceLastInteraction.map((change, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-amber-500 mt-1">•</span>
                      {change}
                    </li>
                  ))}
                </ul>
              )}
            </BriefSection>

            {/* Unresolved Commitments */}
            <BriefSection
              title="Unresolved Commitments"
              icon={<AlertTriangle className="w-3.5 h-3.5 text-orange-500" />}
              defaultOpen={false}
            >
              {activeBrief.unresolvedCommitments.length === 0 ? (
                <p className="text-xs text-muted-foreground">None</p>
              ) : (
                <ul className="space-y-1">
                  {activeBrief.unresolvedCommitments.map((item, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-orange-500 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </BriefSection>

            {/* Risks */}
            <BriefSection
              title="Risks"
              icon={<AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
              defaultOpen={false}
            >
              {activeBrief.risks.length === 0 ? (
                <p className="text-xs text-muted-foreground">No risks identified</p>
              ) : (
                <ul className="space-y-1">
                  {activeBrief.risks.map((risk, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      {risk}
                    </li>
                  ))}
                </ul>
              )}
            </BriefSection>

            {/* Suggested Questions */}
            <BriefSection
              title="Suggested Questions"
              icon={<HelpCircle className="w-3.5 h-3.5 text-blue-500" />}
              defaultOpen={false}
            >
              {activeBrief.suggestedQuestions.length === 0 ? (
                <p className="text-xs text-muted-foreground">None</p>
              ) : (
                <ul className="space-y-1">
                  {activeBrief.suggestedQuestions.map((q, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      {q}
                    </li>
                  ))}
                </ul>
              )}
            </BriefSection>

            {/* Relevant Evidence */}
            <BriefSection
              title="Relevant Evidence"
              icon={<FileText className="w-3.5 h-3.5 text-violet-500" />}
              defaultOpen={false}
            >
              {activeBrief.relevantEvidence.length === 0 ? (
                <p className="text-xs text-muted-foreground">No evidence found</p>
              ) : (
                <ul className="space-y-1">
                  {activeBrief.relevantEvidence.map((evidence, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-violet-500 mt-1">•</span>
                      <div>
                        <span className="text-muted-foreground">{evidence.title}</span>
                        <span className="text-xs text-muted-foreground ml-1">
                          ({evidence.source})
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </BriefSection>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
