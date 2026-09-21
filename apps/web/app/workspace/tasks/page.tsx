"use client";

import { TasksWorkbench } from "@/components/workbenches/tasks-workbench";

export default function TasksPage() {
  return (
    <TasksWorkbench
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
