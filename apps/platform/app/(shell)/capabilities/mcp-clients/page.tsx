import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "MCP Clients — SpineWorkspace Platform",
};

/**
 * MCP Clients: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/capabilities/mcp-clients" linkCurrent>
      <ModuleUnbound route="/capabilities/mcp-clients" />
    </ConsolePage>
  );
}
