import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Deployment Manager — SpineWorkspace Platform",
};

/**
 * Deployment Manager: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/operations/deployments" linkCurrent>
      <ModuleUnbound route="/operations/deployments" />
    </ConsolePage>
  );
}
