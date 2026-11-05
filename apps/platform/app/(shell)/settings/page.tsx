import { PageHeader, Panel } from "@spineworkspace/design-system";
import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { SharedConnectionsPanel } from "@/components/settings/shared-connections-panel";

export const metadata = {
  title: "Settings — SpineWorkspace Platform",
};

const sections = [
  { title: "Organization", description: "Workspace name, members, and roles." },
  { title: "Agent policies", description: "Risk thresholds, auto-approval rules, and Spine boundaries." },
];

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="Settings"
        description="Shared connections, machine access, and workspace governance configuration."
      />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 lg:px-6">
        <SharedConnectionsPanel />
        <ApiKeysPanel />
        <Panel title="Workspace configuration" description="Additional settings available to workspace administrators.">
          <div className="grid gap-3 sm:grid-cols-2">
            {sections.map((section) => (
              <section key={section.title} className="rounded-md border border-border bg-background p-4">
                <h2 className="text-sm font-medium">{section.title}</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{section.description}</p>
              </section>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
