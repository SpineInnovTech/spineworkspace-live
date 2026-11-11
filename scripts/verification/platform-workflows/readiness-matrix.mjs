import {
  CUSTOMER_NAV_GROUPS,
  CONTROL_NAV_GROUP,
} from "../../../apps/platform/lib/navigation-catalog.ts";

const unavailable = new Map([
  ["/developers/keys", "Durable API key owner is not implemented."],
  ["/intelligence/domains", "Per-domain roles are not resolved."],
  ["/control/registries", "Authoritative registry owner decision is pending."],
]);

/** A route census, not a claim of completed workflows or live owner readiness. */
export const readinessMatrix = [...CUSTOMER_NAV_GROUPS, CONTROL_NAV_GROUP].flatMap((group) =>
  group.destinations.map((destination) => ({
    path: destination.route,
    label: destination.label,
    area: group.label,
    boundary: group === CONTROL_NAV_GROUP ? "operator" : "customer",
    requiredProfiles: destination.roles,
    sourceBinding: destination.binding,
    sourcePage: `apps/platform/app/(${group === CONTROL_NAV_GROUP ? "control" : "shell"})${destination.route === "/" ? "" : destination.route}/page.tsx`,
    limitation: unavailable.get(destination.route) ?? null,
  }))
);

export const recoveryCases = [
  {
    path: "/pipelines/runs",
    unavailable: /Pipeline evidence unavailable/i,
    denied: /Pipeline access unavailable/i,
  },
  {
    path: "/context/graph",
    unavailable: /Entity graph unavailable/i,
    denied: /Entity graph unavailable/i,
  },
  {
    path: "/intelligence/routing",
    unavailable: /Intelligence evidence unavailable/i,
    denied: /Intelligence evidence unavailable/i,
  },
  {
    path: "/govern/policies",
    unavailable: /Governance records are unavailable/i,
    denied: /Access needs to be verified/i,
  },
  {
    path: "/developers/logs",
    unavailable: /Developer activity needs attention/i,
    denied: /Developer activity needs attention/i,
  },
  {
    path: "/capabilities",
    unavailable: /Evidence could not be loaded/i,
    denied: /Evidence could not be loaded/i,
  },
];

export function readinessIdentity(authorization) {
  if (
    ![
      "Bearer local-operator",
      "Bearer local-member",
      "Bearer local-owner-unavailable",
      "Bearer local-owner-denied",
    ].includes(authorization)
  )
    return null;
  return {
    user: authorization === "Bearer local-member" ? "local-member" : "local-operator",
    tenant: "fixture-operator-org",
    workspaceId: "local-test-workspace",
    role: authorization === "Bearer local-member" ? "member" : "admin",
    ownerStatus:
      authorization === "Bearer local-owner-unavailable"
        ? 503
        : authorization === "Bearer local-owner-denied"
          ? 403
          : null,
  };
}
