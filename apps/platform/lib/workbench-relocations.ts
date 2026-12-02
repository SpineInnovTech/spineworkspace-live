/**
 * Domain workbench pages the Console used to serve, and their home in the
 * Workbench (`apps/web`). The Console keeps only these redirects. A requested
 * sub-path only selects a row; it never becomes part of the destination.
 */
export type RelocatedDomain = "customer-success" | "technical-operations";

const ACCOUNT_SUCCESS = "/workspace/work/account-success";
const TECHNICAL_ACCOUNT_SUCCESS = "/workspace/work/technical-account-success";

const RELOCATIONS: Record<RelocatedDomain, { root: `/${string}`; views: Record<string, `/${string}`> }> = {
  "customer-success": {
    root: ACCOUNT_SUCCESS,
    views: {
      accounts: `${ACCOUNT_SUCCESS}/accounts`,
      health: `${ACCOUNT_SUCCESS}/account-health`,
      renewals: `${ACCOUNT_SUCCESS}/renewals`,
      tam: TECHNICAL_ACCOUNT_SUCCESS,
    },
  },
  "technical-operations": {
    root: TECHNICAL_ACCOUNT_SUCCESS,
    views: {},
  },
};

/** The Workbench path for a retired Console domain URL; unknown sub-paths open the domain root. */
export function workbenchPathFor(domain: RelocatedDomain, segments: readonly string[] | undefined): `/${string}` {
  const relocation = RELOCATIONS[domain];
  const first = segments?.[0];
  if (first && Object.hasOwn(relocation.views, first)) return relocation.views[first]!;
  return relocation.root;
}
