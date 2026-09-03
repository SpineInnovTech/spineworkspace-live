"use client";

import { useState } from "react";
import {
  Bot,
  CornerDownLeft,
  Lightbulb,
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

export function RealChatView() {
  const [input, setInput] = useState("");

  return (
    <div className="flex h-[calc(100vh-80px)] w-full rounded-lg border bg-background overflow-hidden">
      {/* Sidebar: Chat Channels/DMs */}
      <div className="w-64 border-r bg-muted/30 flex flex-col">
        <div className="p-4 border-b">
          <Button className="w-full justify-start gap-2" variant="outline">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-2">
            <div className="text-xs font-medium text-muted-foreground px-2 pt-2 pb-1">
              Triage Channels
            </div>
            <ChannelItem active title="Triage Support" tag="AI Active" />
            <ChannelItem title="Triage Sales Ops" tag="AI Active" />
            <div className="text-xs font-medium text-muted-foreground px-2 pt-4 pb-1">Channels</div>
            <ChannelItem title="# customer-zero" />
            <ChannelItem title="# product-engineering" />
            <div className="text-xs font-medium text-muted-foreground px-2 pt-4 pb-1">
              Direct Messages
            </div>
            <ChannelItem title="Priya Sharma" />
            <ChannelItem title="Dev Patel" />
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-card/10">
        {/* Header */}
        <div className="h-14 border-b flex items-center justify-between px-4 bg-background/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Triage Support</h2>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Badge variant="secondary" className="h-4 text-[10px] px-1 font-normal">
                  Triage Agent Linked
                </Badge>
                • Monitored by Orchestrator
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
                className="bg-primary/10 text-primary border-primary/20 text-xs font-normal py-1 px-3"
              >
                <ShieldAlert className="h-3.5 w-3.5 mr-1.5" />
                This Triage channel acts as the gateway to the Fortress Spine. Mutations are
                proposed and must be approved.
              </Badge>
            </div>

            {/* Chat Messages */}
            <ChatMessage
              role="user"
              content="A customer reported that their integration key is failing after the latest sync. Can you check their tenant?"
            />

            <ChatMessage
              role="twin"
              content="I am querying the telemetry data and the Spine Cache for recent sync failures."
              tools={[
                { name: "Query Telemetry: Failed Syncs", status: "completed" },
                { name: "Fetch Tenant Config: Integrations", status: "completed" },
              ]}
            />

            <ChatMessage
              role="twin"
              content="The tenant's API key was rotated automatically due to a 90-day expiry policy, but the target system wasn't updated. 

I can push a config update to their connected integration via the API. Do you want me to propose this change?"
            />

            <ChatMessage role="user" content="Yes, please propose the fix." />

            <ChatMessage
              role="twin"
              content="I've prepared the configuration patch. It has been routed to the Approvals queue."
              action={{
                title: "Config Patch: Update Integration Key",
                description: "Proposing an API mutation to external tool for Tenant #4092",
                status: "Pending Approval in My Work",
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
                placeholder="Message Triage Support..."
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
              Triage Agent will evaluate requests before proposing actions to the Fortress Spine.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelItem({ title, tag, active }: { title: string; tag?: string; active?: boolean }) {
  return (
    <button
      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between gap-1 ${
        active ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
      }`}
    >
      <div className="truncate">{title}</div>
      {tag && (
        <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded uppercase font-bold">
          {tag}
        </span>
      )}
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
          <AvatarFallback className="bg-secondary text-secondary-foreground border-primary/20 text-primary">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        )}
      </Avatar>

      <div
        className={`flex flex-col gap-2 max-w-[80%] ${role === "user" ? "items-end" : "items-start"}`}
      >
        <div className="text-xs font-medium text-muted-foreground px-1">
          {role === "user" ? "You" : "Triage Agent"}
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
