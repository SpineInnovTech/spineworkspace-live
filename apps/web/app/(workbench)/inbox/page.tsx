import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inbox",
  description: "Unified communication intake - every channel that requires a response or action",
};

export default function InboxPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Inbox</h1>
        <p className="text-muted-foreground">
          Unified communication intake. Not just email — every channel that requires a response or
          action.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Communication + Work + Signal domains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Email threads with extracted actions</p>
            <p>• Chat threads requiring response</p>
            <p>• Spine signals targeting you</p>
            <p>• Lifecycle handoffs awaiting acknowledgment</p>
            <p>• Pending approvals</p>
            <p className="pt-4 border-t border-border">
              <strong>Twin extracts:</strong> Entities • Actions • Sentiment • Urgency • Linked
              records
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
