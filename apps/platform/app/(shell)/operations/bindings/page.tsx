import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Resource Bindings — SpineWorkspace Platform",
};

/**
 * Resource Bindings: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/operations/bindings"
      title="Secrets & Bindings Health"
      description="Metadata-only binding health: declared references, verified bindings and missing checks. Never secret values."
      linkCurrent
    >
      <div data-uxpilot-frame="OPS-SEC-001">
        <ModuleUnbound route="/operations/bindings" />
      </div>
    </ConsolePage>
  );
}
