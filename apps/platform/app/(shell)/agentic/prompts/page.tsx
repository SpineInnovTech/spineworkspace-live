import Link from "next/link";
import {
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { PromptDraftEditor } from "./prompt-draft-editor";

export const metadata = { title: "Prompts & Tools | SpineWorkspace Platform" };

export default async function PromptsAndToolsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/agentic/prompts"
      title="Prompts & Tools"
      description="Draft a prompt and slash command, inspect its variable placeholders, and find where capability bindings are managed."
      binding="contract"
      actions={
        <Button asChild size="sm" variant="outline">
          <Link href="/agentic/playground" prefetch={false}>
            View evaluation requirements
          </Link>
        </Button>
      }
    >
      <div data-uxpilot-frame="PLT-AIH-003" className="space-y-4">
        <Panel
          title="Prompts & slash commands"
          description="A saved prompt registry is not connected. It requires a Gateway read that verifies the workspace, access scope, owner and version of each prompt and its binding references."
          actions={<PlatformBadge variant="unbound">Unavailable</PlatformBadge>}
        >
          <CoreTable
            className="min-w-[39rem]"
            tabIndex={0}
            aria-label="Saved prompts and slash commands"
          >
            <CoreTableHeader>
              <CoreTableRow>
                {[
                  "Command",
                  "Description",
                  "Scope",
                  "Bound tools",
                  "Owner",
                  "Version",
                  "State",
                ].map((label) => (
                  <CoreTableHead key={label} scope="col">
                    {label}
                  </CoreTableHead>
                ))}
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              <CoreTableRow>
                <CoreTableCell colSpan={7}>
                  Saved entries are unavailable. The editor below does not register a command.
                </CoreTableCell>
              </CoreTableRow>
            </CoreTableBody>
          </CoreTable>
        </Panel>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <PromptDraftEditor key={boardScopeKey(viewer)} />
          <Panel
            title="MCP tools & workflows"
            description="Capability bindings are managed separately from prompts."
          >
            <div className="space-y-4 text-sm leading-6">
              <div>
                <h4 className="font-semibold">Capability bindings</h4>
                <p className="text-muted-foreground">
                  Review workspace bindings in Capability Fabric & MCP Pool. This local draft has no
                  binding, and it cannot grant access or call a tool.
                </p>
                <Button asChild variant="link" className="h-auto whitespace-normal px-0 text-left">
                  <Link href="/capabilities/mcp-pool" prefetch={false}>
                    Open Capability Fabric & MCP Pool
                  </Link>
                </Button>
              </div>
              <div className="border-t border-border pt-4">
                <h4 className="font-semibold">Tools Management</h4>
                <p className="text-muted-foreground">
                  Browse the existing inventory without changing a binding.
                </p>
                <Button asChild variant="link" className="h-auto whitespace-normal px-0 text-left">
                  <Link href="/capabilities/assets" prefetch={false}>
                    Open Plugins, Skills & Accelerators
                  </Link>
                </Button>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </ConsolePage>
  );
}
