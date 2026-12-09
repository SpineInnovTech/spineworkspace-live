import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Preferences — SpineWorkspace Platform",
};

/**
 * Preferences: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/settings/preferences"
      title="Settings & Help"
      description="Platform profile, preferences, notifications and support, separate from Agentic Home preferences and never widening access."
      linkCurrent
    >
      <div data-uxpilot-frame="PLT-ORG-005">
        <ModuleUnbound route="/settings/preferences" />
      </div>
    </ConsolePage>
  );
}
