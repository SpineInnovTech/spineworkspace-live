"use client";

export function AiWorkspaceShell({
  user,
  defaultTheme,
}: {
  user: { name: string; email: string };
  defaultTheme?: string;
}) {
  return (
    <div className="min-h-screen bg-background p-6">
      <h1 className="text-2xl font-bold mb-4">AI Workspace</h1>
      <p className="text-muted-foreground">Welcome, {user.name}</p>
      <div className="mt-8 p-4 border rounded-lg bg-card">
        <p className="text-sm text-muted-foreground">AI chat interface placeholder</p>
      </div>
    </div>
  );
}
