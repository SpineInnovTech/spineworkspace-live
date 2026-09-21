"use client";

import { KnowledgeWorkbench } from "@/components/workbenches/knowledge-workbench";

export default function KnowledgeBasePage() {
  return (
    <KnowledgeWorkbench
      destination={{
        label: "Knowledge",
        href: "/workspace/personal/knowledge",
        entity: "knowledge_article",
        projection: "feed",
        capability: "work:read",
        description: "Organizational knowledge, playbooks, and best practices",
        syncModes: [],
        sourceSystems: ["spine-knowledge"],
      }}
    />
  );
}
