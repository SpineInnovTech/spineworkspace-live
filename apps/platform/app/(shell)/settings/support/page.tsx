import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Support — SpineWorkspace Platform",
};

/**
 * Support: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/settings/support"
      title="Settings & Help"
      description="Platform profile, preferences, notifications and support, separate from Agentic Home preferences and never widening access."
      linkCurrent
    >
      <div data-uxpilot-frame="PLT-ORG-005">
        <ModuleUnbound route="/settings/support" />
      </div>
    </ConsolePage>
  );
}
