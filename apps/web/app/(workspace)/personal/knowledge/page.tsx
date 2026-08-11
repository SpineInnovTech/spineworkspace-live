import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Knowledge Base",
  description: "Organizational knowledge and best practices",
};

export default function KnowledgeBasePage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Knowledge Base</h1>
        <p className="text-muted-foreground">
          Organizational knowledge, playbooks, best practices, and runbooks.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Knowledge domain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Team playbooks and runbooks</p>
            <p>• Best practices by department and role</p>
            <p>• Templates for common workflows</p>
            <p>• Organizational policies and guidelines</p>
            <p>• Community-contributed knowledge articles</p>
            <p className="pt-4 border-t border-border">
              <strong>Twin:</strong> Recommends relevant playbooks based on current work context
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
