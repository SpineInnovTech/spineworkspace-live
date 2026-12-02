import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Workspace Settings — SpineWorkspace Platform",
};

/**
 * Workspace Settings: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/settings/workspaces" linkCurrent>
      <ModuleUnbound route="/settings/workspaces" />
    </ConsolePage>
  );
}
