"use client";

import { useState } from "react";
import {
  Bot,
  CornerDownLeft,
  FileText,
  Lightbulb,
  MessageSquare,
  MoreVertical,
  Paperclip,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  Workflow,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function BrainstormingView() {
  const [input, setInput] = useState("");

  return (
    <div className="flex h-[calc(100vh-80px)] w-full rounded-lg border bg-background overflow-hidden">
      {/* Sidebar: Session History */}
      <div className="w-64 border-r bg-muted/30 flex flex-col">
        <div className="p-4 border-b">
          <Button className="w-full justify-start gap-2" variant="outline">
            <Plus className="h-4 w-4" />
            New Brainstorm Session
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-2">
            <div className="text-xs font-medium text-muted-foreground px-2 pt-2 pb-1">Today</div>
            <SessionItem active title="Marketplace growth levers" time="10:24 AM" />
            <SessionItem title="Churn early-warning signals" time="09:12 AM" />
            <div className="text-xs font-medium text-muted-foreground px-2 pt-4 pb-1">
              Previous 7 Days
            </div>
            <SessionItem title="Onboarding friction audit" time="Jul 17" />
            <SessionItem title="Docs consolidation strategy" time="Jul 12" />

            <ChatMessage
              role="user"
              content="These levers look solid. Let's save this strategy so the agents and the broader org can reference it later."
            />

            <ChatMessage
              role="twin"
              content="I've prepared a memory promotion request for this session. It will be added to the Governance queue for approval."
              action={{
                title: "Promote to Organizational Memory",
                description:
                  "Extracting 3 key insights and 1 strategic framework to the Fortress Spine.",
                status: "Pending Governance Approval",
              }}
            />
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-card/10">
        {/* Header */}
        <div className="h-14 border-b flex items-center justify-between px-4 bg-background/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Marketplace growth levers</h2>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Badge variant="secondary" className="h-4 text-[10px] px-1 font-normal">
                  Personal Context
                </Badge>
                • Twin Co-worker Attached
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>

        {/* Chat Scroll Area */}
        <ScrollArea className="flex-1 p-4 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-6 pb-20">
            {/* System Context Message */}
            <div className="flex justify-center">
              <Badge
                variant="outline"
                className="bg-muted/50 text-muted-foreground text-xs font-normal"
              >
                <Lightbulb className="h-3 w-3 mr-1" />
                This is a personal brainstorming session. Nothing is committed to the Spine until
                promoted.
              </Badge>
            </div>

            {/* Chat Messages */}
            <ChatMessage
              role="user"
              content="I need to pull the Q2 growth numbers and map them against our current connector marketplace engagement."
            />

            <ChatMessage
              role="twin"
              content="I'll gather the Q2 metrics and the connector usage stats from the Spine Cache. I'll also map out potential growth levers based on the gaps."
              tools={[
                { name: "Query Spine Cache: Q2 Growth", status: "completed" },
                { name: "Query Spine Cache: Connector Engagement", status: "completed" },
              ]}
            />

            <ChatMessage
              role="twin"
              content="I've analyzed the data. Here are three potential growth levers based on the Q2 drop-off in enterprise engagement:
              
1. **Accelerate SAP Connector Release:** 40% of churned deals requested SAP integration.
2. **Promote the Data Warehouse Capability:** It's underutilized by existing cohorts.
3. **Draft a Mitigation Plan:** For the at-risk renewals identified in the pipeline.

Would you like me to draft the mitigation plan and route it for your approval?"
            />

            <ChatMessage
              role="user"
              content="Yes, please draft the mitigation plan and pull the relevant accounts."
            />

            <ChatMessage
              role="twin"
              content="Drafting the mitigation plan now. I'll push it to the Approvals queue when ready."
              action={{
                title: "Draft Mitigation Plan",
                description: "Proposing a new document linked to 14 At-Risk Accounts",
                status: "Pending Approval in My Work",
              }}
            />

            <ChatMessage
              role="user"
              content="These levers look solid. Let's save this strategy so the agents and the broader org can reference it later."
            />

            <ChatMessage
              role="twin"
              content="I've prepared a memory promotion request for this session. It will be added to the Governance queue for approval."
              action={{
                title: "Promote to Organizational Memory",
                description:
                  "Extracting 3 key insights and 1 strategic framework to the Fortress Spine.",
                status: "Pending Governance Approval",
              }}
            />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 bg-background border-t">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-end w-full rounded-lg border bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring">
              <div className="flex items-center gap-1 p-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground rounded-full hover:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground rounded-full hover:bg-muted"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
              </div>
              <textarea
                className="flex-1 max-h-32 min-h-[44px] resize-none bg-transparent py-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
                placeholder="Ask your Twin Co-worker or brainstorm an idea..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={1}
              />
              <div className="p-2">
                <Button size="icon" className="h-8 w-8 rounded-full" disabled={!input.trim()}>
                  <Send className="h-4 w-4 ml-0.5" />
                </Button>
              </div>
            </div>
            <div className="mt-2 text-center text-xs text-muted-foreground">
              Twin Co-worker can access the Spine Cache and coordinate tools to help you ideate.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SessionItem({ title, time, active }: { title: string; time: string; active?: boolean }) {
  return (
    <button
      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex flex-col gap-1 ${
        active ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
      }`}
    >
      <div className="truncate">{title}</div>
      <div className="text-[10px] opacity-70">{time}</div>
    </button>
  );
}

function ChatMessage({
  role,
  content,
  tools,
  action,
}: {
  role: "user" | "twin";
  content: string;
  tools?: { name: string; status: "loading" | "completed" }[];
  action?: { title: string; description: string; status: string };
}) {
  return (
    <div className={`flex gap-4 ${role === "user" ? "flex-row-reverse" : ""}`}>
      <Avatar className="h-8 w-8 mt-0.5 border">
        {role === "user" ? (
          <AvatarFallback className="bg-primary text-primary-foreground">
            <User className="h-4 w-4" />
          </AvatarFallback>
        ) : (
          <AvatarFallback className="bg-secondary text-secondary-foreground">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        )}
      </Avatar>

      <div
        className={`flex flex-col gap-2 max-w-[80%] ${role === "user" ? "items-end" : "items-start"}`}
      >
        <div className="text-xs font-medium text-muted-foreground px-1">
          {role === "user" ? "You" : "Twin Co-worker"}
        </div>

        {tools && tools.length > 0 && (
          <div className="flex flex-col gap-1.5 w-full">
            {tools.map((t, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs bg-muted/50 border rounded-md px-3 py-1.5 text-muted-foreground w-fit"
              >
                <Workflow className="h-3 w-3" />
                {t.name}
              </div>
            ))}
          </div>
        )}

        {content && (
          <div
            className={`rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
              role === "user"
                ? "bg-primary text-primary-foreground rounded-tr-sm"
                : "bg-muted/50 border text-foreground rounded-tl-sm"
            }`}
          >
            {content}
          </div>
        )}

        {action && (
          <Card className="w-full p-4 mt-1 border-primary/20 bg-primary/5 flex flex-col gap-2">
            <div className="flex items-center gap-2 font-medium text-sm text-primary">
              <Sparkles className="h-4 w-4" />
              {action.title}
            </div>
            <div className="text-xs text-muted-foreground">{action.description}</div>
            <div className="mt-2 pt-2 border-t border-primary/10 flex items-center justify-between text-xs font-medium">
              <span className="text-amber-600 flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" />
                {action.status}
              </span>
              <Button variant="link" size="sm" className="h-auto p-0 text-primary">
                View Queue
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
