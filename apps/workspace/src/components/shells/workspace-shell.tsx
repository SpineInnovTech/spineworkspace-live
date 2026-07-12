export function WorkspaceShell({ children, user }: { children: React.ReactNode; user?: { name: string; email: string } }) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
