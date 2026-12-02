import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Adaptive Autotuner — SpineWorkspace Platform",
};

/**
 * Adaptive Autotuner: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/agents/autotuner" linkCurrent>
      <ModuleUnbound route="/agents/autotuner" />
    </ConsolePage>
  );
}
