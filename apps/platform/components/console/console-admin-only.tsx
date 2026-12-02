import { Banner, Panel } from "@spineworkspace/design-system/primitives";

/**
 * Locked state for an admin-only Console area (ADR-2026-12-02-01, decision 4).
 * The page renders this instead of any data; the member keeps the navigation
 * entry and the explanation.
 */
export function ConsoleAdminOnly({ organization }: { organization?: string | null }) {
  return (
    <Panel title="Organization owners and admins only">
      <Banner variant="policy" title="Organization owners and admins only">
        Ask an owner or admin of {organization ?? "this organization"} for access.
      </Banner>
    </Panel>
  );
}
