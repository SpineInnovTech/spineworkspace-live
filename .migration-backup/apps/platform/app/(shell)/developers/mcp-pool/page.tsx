import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Developer MCP Pool — SpineWorkspace Platform",
};

/**
 * Developer MCP Pool: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/developers/mcp-pool" linkCurrent>
      <ModuleUnbound route="/developers/mcp-pool" />
    </ConsolePage>
  );
}
