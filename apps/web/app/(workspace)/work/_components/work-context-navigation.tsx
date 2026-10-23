"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BUSINESS_DOMAINS, canonicalProductPath, domainEntryPath } from "@spineworkspace/workbench-config";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";

const EXECUTION_LISTS = [
  ["Overview", "/work"], ["Inbox", "/work/inbox"], ["Tasks", "/work/tasks"], ["My Queue", "/work/queue"],
  ["Approvals", "/work/approvals"], ["Goals", null], ["Deliverables", null], ["Follow-ups", null],
  ["SLA & Commitments", null], ["Notifications", "/work/notifications"], ["Work Calendar", null], ["Operational Objects", null],
] as const;

export function WorkContextNavigation() {
  const { user } = useAuthenticatedUser();
  const { profile } = useDepartment();
  const browserPath = usePathname();
  const browserQuery = useSearchParams();
  const location = new URL(canonicalProductPath(browserPath + (browserQuery.size ? `?${browserQuery}` : "")) ?? browserPath, "https://product.invalid");
  const pathname = location.pathname;
  const query = location.searchParams;
  const domains = BUSINESS_DOMAINS.filter((domain) => domain.projections.some((projection) => user?.accessibleDomains.includes(projection)));
  const preserve = (path: string) => {
    const url = new URL(path, "https://product.invalid");
    for (const key of ["scope", "team", "entity", "entityId", "workId", "mode"]) {
      const value = query.get(key);
      if (value) url.searchParams.set(key, value);
    }
    return url.pathname + url.search;
  };
  return <nav aria-label="Work context" className="border-b px-4 py-3 space-y-3">
    <div className="flex flex-wrap gap-3"><Link href="/work" className="font-medium">All Work</Link>{domains.map((domain) => <Link key={domain.id} href={preserve(domainEntryPath(domain.id, user?.accessibleDomains ?? [], query.get("projection") ?? profile?.projectionId) ?? "/work")} className="text-sm underline">{domain.label}</Link>)}</div>
    <div aria-label="Execution lists" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {EXECUTION_LISTS.map(([label, href]) => href
        ? <Link key={label} href={preserve(href)} aria-current={pathname === href ? "page" : undefined} className="underline">{label}</Link>
        : <span key={label} aria-disabled="true" title="Currently unavailable" className="text-muted-foreground">{label}</span>)}
    </div>
    {pathname.startsWith("/work/domains/") && <div className="flex flex-wrap gap-3" aria-label="Authorized domain views">{profile?.navigation.work.map((view) => {
      const href = canonicalProductPath(`/workspace/work/${profile.projectionId}/${view.path}`);
      return href ? <Link key={view.id} href={preserve(href)} className="text-sm underline">{view.label}</Link> : null;
    })}</div>}
  </nav>;
}
