/**
 * Role-scoped Workbench views.
 *
 * A Workbench does not show everything its domain owns. It shows the four things a person needs in order — connect
 * the systems, onboard the work, do the work, run the team — and each of those is gated by a role requirement.
 * The gate is declared here once so the navigation, the route guard and the tests read the same list; a view that is
 * not listed is not reachable, and a role that does not clear the requirement never sees the entry.
 *
 * Nothing here reads a session. `viewsFor` is pure: callers pass the role they verified, and a missing role yields
 * an empty list rather than a default, so an unauthenticated request cannot inherit a member's view.
 */

export type Role = "owner" | "admin" | "lead" | "member" | "viewer";
export type Requirement = "any" | "member" | "lead" | "admin";

const RANK: Record<Role, number> = { viewer: 0, member: 1, lead: 2, admin: 3, owner: 4 };
const NEED: Record<Requirement, number> = { any: 0, member: 1, lead: 2, admin: 3 };

export interface WorkbenchView {
  /** URL segment under the domain host. */
  id: "onboarding" | "connections" | "work" | "team";
  title: string;
  purpose: string;
  requirement: Requirement;
}

const VIEWS: WorkbenchView[] = [
  {
    id: "onboarding",
    title: "Onboarding",
    purpose: "Name the workspace, confirm the domain, invite the first people. One screen, resumable.",
    requirement: "any",
  },
  {
    id: "connections",
    title: "Host connections",
    purpose: "Connect the systems this domain reads from, and see what each connection actually returned.",
    requirement: "lead",
  },
  {
    id: "work",
    title: "Work",
    purpose: "The queue this domain owns: what is waiting, what is blocked, what the Twin has prepared.",
    requirement: "member",
  },
  {
    id: "team",
    title: "Team & roles",
    purpose: "Who is in this domain, what role they hold, and what that role opens.",
    requirement: "admin",
  },
];

export function clear(role: Role, requirement: Requirement): boolean {
  return RANK[role] >= NEED[requirement];
}

/** The views a verified role may enter. No role → no views. */
export function viewsFor(role: Role | null | undefined): WorkbenchView[] {
  if (!role) return [];
  return VIEWS.filter((view) => clear(role, view.requirement));
}

export function viewById(id: string): WorkbenchView | undefined {
  return VIEWS.find((view) => view.id === id);
}

/** Every view, including those this role cannot enter — for rendering the locked entries honestly. */
export function allViews(): WorkbenchView[] {
  return VIEWS;
}

/**
 * Where this domain starts. Onboarding until the host is connected; the work queue after that. A viewer never
 * lands on the queue, because a viewer cannot act on it.
 */
export function landingView(role: Role, connected: boolean): WorkbenchView {
  if (!connected) return VIEWS[0];
  if (!clear(role, "member")) return VIEWS[0];
  return VIEWS[2];
}
