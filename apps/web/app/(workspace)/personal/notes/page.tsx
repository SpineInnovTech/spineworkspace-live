import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Notes",
  description: "Your personal notes and thoughts",
};

export default function NotesPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Notes</h1>
        <p className="text-muted-foreground">
          Personal notes, memos, and ideas linked to Spine entities for context.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Knowledge + Memory domains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Personal note-taking and journaling</p>
            <p>• Link notes to accounts, deals, people</p>
            <p>• Tagging and full-text search</p>
            <p>• Markdown and rich editing</p>
            <p>• Permanent revision history</p>
            <p className="pt-4 border-t border-border">
              <strong>Memory:</strong> Stored as personal memory entries with entity linkage
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
