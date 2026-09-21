"use client";

import { NotesWorkbench } from "@/components/workbenches/notes-workbench";

export default function NotesPage() {
  return (
    <NotesWorkbench
      destination={{
        label: "Notes",
        href: "/workspace/personal/notes",
        entity: "personal_note",
        projection: "feed",
        capability: "work:read",
        description: "Personal notes and ideas linked to Spine entities",
        syncModes: [],
        sourceSystems: ["personal-memory"],
      }}
    />
  );
}
