"use client";

import { FavoritesWorkbench } from "@/components/workbenches/favorites-workbench";

export default function FavoritesPage() {
  return (
    <FavoritesWorkbench
      destination={{
        label: "Favorites",
        href: "/workspace/favorites",
        entity: "favorite",
        projection: "dashboard",
        capability: "work:read",
        description: "Pinned entities for quick access",
        syncModes: [],
        sourceSystems: ["personal-memory"],
      }}
    />
  );
}
