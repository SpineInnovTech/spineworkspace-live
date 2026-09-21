"use client";

import { ChatWorkbench } from "@/components/workbenches/chat-workbench";

export default function ChatPage() {
  return (
    <ChatWorkbench
      destination={{
        label: "Chat",
        href: "/workspace/communications/chat",
        entity: "Conversation",
        projection: "feed",
        capability: "work:read",
        description: "Unified conversation across Slack, Teams, and internal chat",
        syncModes: ["connector", "webhook"],
        sourceSystems: ["slack", "teams", "discord"],
      }}
    />
  );
}
