import { notFound, redirect } from "next/navigation";

/**
 * `/platform/*` folded into the new IA. Redirect map kept for one release.
 */
const SECTION_ROUTES: Record<string, string> = {
  "integration-manager": "/integrate",
  "connector-marketplace": "/integrate/marketplace",
  "activation-hub": "/integrate/activate",
  "capability-manager": "/capabilities",
  "mcp-pool": "/capabilities/mcp-pool",
  "ai-models": "/intelligence/models",
  knowledge: "/context/knowledge",
  "memory-continuity": "/context/continuity",
  "context-assembly": "/intelligence/twin",
  automation: "/pipelines/workflows",
  pipelines: "/pipelines",
  governance: "/govern/approvals",
  approvals: "/govern/approvals",
  audit: "/govern/audit",
  policies: "/govern/policies",
  observability: "/govern/observability",
  organizations: "/admin/organizations",
  users: "/admin/members",
  roles: "/admin/members",
  billing: "/admin/billing",
  deployments: "/control/releases",
  "api-keys": "/developers/keys",
  security: "/admin/security",
  settings: "/developers/keys",
};

export default async function PlatformSectionRedirect({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const target = SECTION_ROUTES[section.toLowerCase()];
  if (!target) notFound();
  redirect(target);
}
