import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Work",
  description: "Everything assigned to you across all functions",
};

export default function MyWorkPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">My Work</h1>
        <p className="text-muted-foreground">
          Everything assigned to you across all functions. The single source of personal work truth.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Work domain projection</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Tasks assigned to current user</p>
            <p>• Work items from all projects</p>
            <p>• Approvals waiting for your decision</p>
            <p>• Lifecycle handoffs received</p>
            <p className="pt-4 border-t border-border">
              <strong>Views:</strong> Today • This week • By project • By entity • Waiting on others
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
