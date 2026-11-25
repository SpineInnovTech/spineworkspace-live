/** Catalog ids for Govern console routes (Spine screen registry). */
export const GOVERN_APPROVAL_INBOX_IDS = { screen: "S232", page: "PL33" } as const;
export const GOVERN_APPROVAL_DETAIL_IDS = { screen: "S233" } as const;

/** Catalog ids for Integration Manager routes (`/integrate`). */
export const INTEGRATE_MANAGER_IDS = {
  overview: { screen: "S056", page: "PL09" },
  connections: { screen: "S058", page: "PL11" },
} as const;

export function catalogDeepLink(screenId: string): string {
  return `/screens?q=${encodeURIComponent(screenId)}`;
}