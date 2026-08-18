import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tasks",
  description: "All tasks across all projects, departments, and entities",
};

export default function TasksPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Tasks</h1>
        <p className="text-muted-foreground">
          The task management surface. All tasks across all projects, all departments, all entities.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Work domain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Full task table, filterable by project, entity, owner, status, due date</p>
            <p>• Linked work items from Engineering (Linear/Jira sync)</p>
            <p className="pt-4 border-t border-border">
              <strong>Views:</strong> List • Board • Timeline • By project • By entity • My tasks •
              Team tasks
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
