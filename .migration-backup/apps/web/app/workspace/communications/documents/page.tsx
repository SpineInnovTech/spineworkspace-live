"use client";

import { DocumentsWorkbench } from "@/components/workbenches/documents-workbench";

export default function DocumentsPage() {
  return (
    <DocumentsWorkbench
      destination={{
        label: "Documents",
        href: "/workspace/communications/documents",
        entity: "document",
        projection: "table",
        capability: "work:read",
        description: "Documents shared with you, organized by entity and recency",
        syncModes: ["connector"],
        sourceSystems: ["drive", "sharepoint", "dropbox"],
      }}
    />
  );
}
