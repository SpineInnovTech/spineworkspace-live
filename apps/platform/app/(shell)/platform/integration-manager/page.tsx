import { SharedConnectionsPanel } from "@/components/settings/shared-connections-panel";

export const metadata = {
  title: "Integration Manager — SpineWorkspace Platform",
  description: "One shared grant per provider, reused by every SpineWorkspace surface.",
};

export default function IntegrationManagerPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Activate
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Integration Manager</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Connections are granted once per provider for the whole workspace. Platform, web, and
          agents reuse the same grant, so a user never authorizes the same provider twice.
        </p>
      </header>

      <SharedConnectionsPanel />
    </div>
  );
}
