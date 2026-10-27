"use client";

import { useSearchParams } from "next/navigation";
import { TasksWorkbench } from "@/components/workbenches/tasks-workbench";
import { tasksInitialView } from "@/lib/workspace/tasks-view";

export default function TasksPage() {
  const searchParams = useSearchParams();
  return (
    <TasksWorkbench
      initialView={tasksInitialView(searchParams?.get("view"))}
      destination={{
        label: "Tasks",
        href: "/workspace/tasks",
        entity: "Task",
        projection: "table",
        capability: "work:read",
        description: "Universal task execution across all projects, departments, and entities",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["linear", "jira", "asana"],
      }}
    />
  );
}
