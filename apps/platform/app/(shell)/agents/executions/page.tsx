import { GovernanceConsolePage } from "@/components/governance/console-page";

/**
 * Agent Executions: the same governance record Hermes keeps, shown at the agent entry point.
 * Saved execution receipts and verification outcomes; no execution is started from here.
 */
export default function Page() {
  return <GovernanceConsolePage view="executions" />;
}
