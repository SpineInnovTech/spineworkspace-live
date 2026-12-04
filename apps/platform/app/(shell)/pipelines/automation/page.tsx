import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Automation Manager — SpineWorkspace Platform",
};

/**
 * Automation Manager: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/pipelines/automation" linkCurrent>
      <ModuleUnbound route="/pipelines/automation" />
    </ConsolePage>
  );
}
