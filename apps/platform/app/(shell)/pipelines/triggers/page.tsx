import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Trigger Manager — SpineWorkspace Platform",
};

/**
 * Trigger Manager: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/pipelines/triggers" linkCurrent>
      <ModuleUnbound route="/pipelines/triggers" />
    </ConsolePage>
  );
}
