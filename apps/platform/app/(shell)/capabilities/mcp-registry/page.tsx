import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "MCP Registry — SpineWorkspace Platform",
};

/**
 * MCP Registry: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/capabilities/mcp-registry" linkCurrent>
      <ModuleUnbound route="/capabilities/mcp-registry" />
    </ConsolePage>
  );
}
