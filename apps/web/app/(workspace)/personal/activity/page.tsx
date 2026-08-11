import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activity",
  description: "Personal operational timeline — work history, decisions, and context",
};

export default function ActivityLogPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Activity</h1>
        <p className="text-muted-foreground">
          Personal operational timeline. Work history, AI activity, decisions, context switches, and
          workspace interactions.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Memory domain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Work history and context switches</p>
            <p>AI and Twin activity log</p>
            <p>Decision records and approvals</p>
            <p>Workflow participation timeline</p>
            <p>Memory evolution and learning</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
