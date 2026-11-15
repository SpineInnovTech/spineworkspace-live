import { Banner, PageHeader, Panel } from "@spineworkspace/design-system/primitives";

/**
 * Operator surfaces are not part of the customer Platform Board.
 *
 * The Board is a tenant-scoped management application. Fleet-wide operator
 * functions (super-admin control plane, cross-tenant administration, platform
 * bindings) belong to the operator console, which has its own identity and
 * authorization. A customer session — including a customer admin — carries no
 * operator identity, so these routes deny rather than guess.
 */
export function OperatorOnlyNotice({ surface }: { surface: string }) {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Not available in the Platform Board"
        description="This route is an operator surface and is not part of the customer management application."
      />
      <div className="flex-1 space-y-4 px-4 py-4 lg:px-6">
        <Banner variant="policy" title="Operator access required">
          {surface} is administered from the SpineWorkspace operator console. The Platform Board
          enforces tenant scope and cannot grant fleet-wide authority, so this route is closed here.
        </Banner>
        <Panel title="What to use instead">
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              Tenant-scoped administration lives in the Board: organization, workspaces, members,
              roles, security and configuration.
            </li>
            <li>
              Fleet-wide operations are performed in the operator console by an operator identity.
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
