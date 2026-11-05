import { ApiKeysPanel } from "@/components/settings/api-keys-panel";

export const metadata = {
  title: "API Keys — SpineWorkspace Platform",
  description: "Programmatic access credentials for the gateway, Omni Router, and MCP server.",
};

export default function ApiKeysPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Administration
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">API Keys</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Keys are scoped to this tenant, shown once at creation, and stored as hashes. Revoking a
          key takes effect immediately for every caller.
        </p>
      </header>

      <ApiKeysPanel />
    </div>
  );
}
