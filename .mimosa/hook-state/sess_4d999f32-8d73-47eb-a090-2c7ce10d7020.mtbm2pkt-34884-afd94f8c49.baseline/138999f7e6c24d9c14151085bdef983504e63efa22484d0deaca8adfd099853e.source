import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Favorites",
  description: "Your pinned and favorite entities",
};

export default function FavoritesPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Favorites</h1>
        <p className="text-muted-foreground">
          Accounts, deals, projects, and entities you&apos;ve marked as favorites for quick access.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected to Spine</CardTitle>
          <CardDescription>Memory domain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Pin and organize your favorite entities</p>
            <p>• Cross-layer favorites (accounts, projects, docs, people)</p>
            <p>• Personal organization and shortcuts</p>
            <p>• Preserved across sessions and devices</p>
            <p>• Collections and groupings</p>
            <p className="pt-4 border-t border-border">
              <strong>Memory:</strong> User memory layer stores favorite flags and custom groupings
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
