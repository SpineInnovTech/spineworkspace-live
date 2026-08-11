import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Brainstorming",
  description: "Collaborative ideation and creative work",
};

export default function BrainstormingPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Brainstorming</h1>
        <p className="text-muted-foreground">
          Collaborative ideation spaces for creative work and strategic planning.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Knowledge + Memory domains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Shared brainstorming canvases and boards</p>
            <p>• Ideas linked to projects and initiatives</p>
            <p>• Voting and prioritization tools</p>
            <p>• Real-time collaboration features</p>
            <p>• Idea-to-project conversion workflow</p>
            <p className="pt-4 border-t border-border">
              <strong>Twin:</strong> Suggests related ideas and synthesis patterns
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
