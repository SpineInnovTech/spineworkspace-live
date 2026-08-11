import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Documents",
  description: "Shared documents and files",
};

export default function DocumentsPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Documents</h1>
        <p className="text-muted-foreground">
          Documents shared with you, organized by entity and recency.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Knowledge + Communication domains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Shared files and documents from team</p>
            <p>• Linked to accounts, deals, and projects</p>
            <p>• Automatic document classification</p>
            <p>• Version history and change tracking</p>
            <p>• Full-text search across documents</p>
            <p className="pt-4 border-t border-border">
              <strong>Twin extracts:</strong> Key information • Contracts • Compliance documents
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
