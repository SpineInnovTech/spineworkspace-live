import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Agent Executions — SpineWorkspace Platform",
};

/**
 * Agent Executions: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/agents/executions" linkCurrent>
      <ModuleUnbound route="/agents/executions" />
    </ConsolePage>
  );
}
