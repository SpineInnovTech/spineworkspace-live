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
    <ConsolePage route="/operations/bindings" linkCurrent>
      <ModuleUnbound route="/operations/bindings" />
    </ConsolePage>
  );
}
