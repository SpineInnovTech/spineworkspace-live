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
    <ConsolePage
      route="/settings/feature-flags"
      title="Feature Flags & Experiments"
      description="Configured targeting and observed rollout by environment; every metric names its window and source, and changes stay governed."
      linkCurrent
    >
      <div data-uxpilot-frame="PLT-FLG-001">
        <ModuleUnbound route="/settings/feature-flags" />
      </div>
    </ConsolePage>
  );
}
