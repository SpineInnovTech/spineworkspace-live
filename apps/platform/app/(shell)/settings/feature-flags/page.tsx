import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Feature Flags — SpineWorkspace Platform",
};

/**
 * Feature Flags: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/settings/feature-flags" linkCurrent>
      <ModuleUnbound route="/settings/feature-flags" />
    </ConsolePage>
  );
}
