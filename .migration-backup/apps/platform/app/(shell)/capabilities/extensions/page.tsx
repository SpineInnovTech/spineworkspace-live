import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Extension Manager — SpineWorkspace Platform",
};

/**
 * Extension Manager: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/capabilities/extensions" linkCurrent>
      <ModuleUnbound route="/capabilities/extensions" />
    </ConsolePage>
  );
}
