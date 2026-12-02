import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Developer Workbench — SpineWorkspace Platform",
};

/**
 * Developer Workbench: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/developers/workbench" linkCurrent>
      <ModuleUnbound route="/developers/workbench" />
    </ConsolePage>
  );
}
