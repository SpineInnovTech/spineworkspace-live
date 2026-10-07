import type { DonorRuntimeAdapterId } from "./adapter-contract";

const DOMAIN_VIEWS_ROOT = "components/domain-views";

/** Maps projection hosts to their primary domain-views package (for catalog provenance). */
export const PROJECTION_DOMAIN_VIEW_PACKAGE: Record<string, string> = {
  sales: "sales",
  support: "support",
  service: "service",
  marketing: "marketing",
  finance: "finance",
  productengineering: "productengineering",
  engineering: "product-engineering",
  revops: "revops",
  content: "content",
  personal: "personal",
  humanresources: "humanresources",
  legal: "legal",
  product: "product",
  operations: "operations",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  "business-intelligence": "business-intelligence",
  ops: "ops",
  brandstore: "brandstore",
  founder: "founder",
  founderops: "founder",
  "book-of-records": "book-of-records",
  "account-success": "account-success",
  cs: "account-success",
  "technical-account-success": "technical-account-success",
  businessops: "bizops",
};

export function adapterIdToDomainViewsSourcePath(adapterId: DonorRuntimeAdapterId): string {
  const dot = adapterId.indexOf(".");
  const pkg = adapterId.slice(0, dot);
  const view = adapterId.slice(dot + 1);
  return `${DOMAIN_VIEWS_ROOT}/${pkg}/${view}-adapter.tsx`;
}

export function rewriteL1ViewsPathToDomainViews(l1Path: string): string | null {
  const match = l1Path.match(/^components\/l1\/([^/]+)\/views\/(.+)$/);
  if (!match) return null;
  return `${DOMAIN_VIEWS_ROOT}/${match[1]}/views/${match[2]}`;
}

export function domainViewsPackageRoot(packageId: string): string {
  return `${DOMAIN_VIEWS_ROOT}/${packageId}`;
}

/**
 * Canonical on-disk runtime surface for a donor binding: domain-views adapter when
 * receivingAdapter is set, else domain-views view shim when the donor lived under l1/views.
 */
export function canonicalDonorSourcePath(binding: {
  receivingAdapter: DonorRuntimeAdapterId;
  donor: { sourcePath: string };
}): string {
  const current = binding.donor.sourcePath;
  if (current.startsWith(`${DOMAIN_VIEWS_ROOT}/`)) return current;

  const fromViews = rewriteL1ViewsPathToDomainViews(current);
  if (fromViews) return fromViews;

  return adapterIdToDomainViewsSourcePath(binding.receivingAdapter);
}

export function withCanonicalDonorSourcePath<
  T extends { receivingAdapter: DonorRuntimeAdapterId; donor: { sourcePath: string } & Record<string, unknown> },
>(binding: T): T {
  return {
    ...binding,
    donor: {
      ...binding.donor,
      sourcePath: canonicalDonorSourcePath(binding),
    },
  };
}
