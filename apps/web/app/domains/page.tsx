import Link from "next/link";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { getPublicDomainName } from "@/lib/domain-aliases";
import { getDomainLogo } from "@/lib/host-logos";

/**
 * /domains — public index of all domain workspaces.
 * Shows public-facing names, not internal registry IDs.
 */

const domainLabels: Record<string, string> = {
  "account-success": "Customer Success",
  bizops: "Business Operations",
  finance: "Finance",
  "it-admin": "IT Administration",
  leads: "Leads",
  marketing: "Marketing",
  personal: "Personal Workspace",
  procurement: "Procurement",
  "product-engineering": "Product Engineering",
  revops: "Revenue Operations",
  salesops: "Sales",
  service: "Service",
  "student-teacher": "Education",
};

const domainColors: Record<string, string> = {
  "account-success": "#10B981",
  bizops: "#6366F1",
  finance: "var(--iw-warning)",
  "it-admin": "var(--iw-danger)",
  leads: "#F97316",
  marketing: "#EC4899",
  personal: "#8B5CF6",
  procurement: "#14B8A6",
  "product-engineering": "var(--iw-info)",
  revops: "#06B6D4",
  salesops: "#A855F7",
  service: "var(--iw-success)",
  "student-teacher": "var(--iw-warning)",
};

export default function DomainsPage() {
  const domains = Object.entries(domainRouteManifest);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Domain Workspaces</h1>
          <p className="text-muted-foreground mt-2">
            Explore {domains.length} operational domains. Each domain is a Role × Department
            projection of the Business Context Spine. Sign in to access your operational views.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {domains.map(([internalId, views]) => {
            const publicName = getPublicDomainName(internalId);
            return (
              <Link
                key={internalId}
                href={`/domains/${publicName}`}
                className="block rounded-lg border bg-card p-5 hover:shadow-md transition group"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    {(() => {
                      const logo = getDomainLogo(internalId);
                      return logo ? (
                        <img src={logo.src} alt={logo.alt} className="w-8 h-8 rounded" />
                      ) : (
                        <div
                          className="w-3 h-3 rounded-full mt-1.5"
                          style={{ backgroundColor: domainColors[internalId] ?? "var(--iw-text-muted)" }}
                        />
                      );
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold group-hover:text-primary transition">
                      {domainLabels[internalId] ?? internalId}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      {views.length} views
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {views.slice(0, 4).map((v) => (
                        <span
                          key={v}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                        >
                          {v}
                        </span>
                      ))}
                      {views.length > 4 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          +{views.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}