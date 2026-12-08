import type { ReactNode } from "react";
import Link from "next/link";

const destinations = [
  { path: "/readiness", label: "Readiness Checklist" },
  { path: "/activity", label: "My Decisions" },
  { path: "/govern/executions", label: "Execution Outcomes" },
] as const;

/** PLT-HOME-002: views stay on their existing protected routes, not in a client-side role switch.
 *  The executions view carries its own approved frame (PLT-GOV-003) and title. */
export function ActivityReadinessPage({
  route,
  profile,
  title,
  description,
  frame,
  children,
}: {
  route: (typeof destinations)[number]["path"];
  profile: string;
  title?: string;
  description?: string;
  frame?: "PLT-HOME-002" | "PLT-GOV-003";
  children: ReactNode;
}) {
  const permitted = destinations.filter(
    ({ path }) =>
      path === "/readiness" ||
      (path === "/activity" && profile !== "guest") ||
      (path === "/govern/executions" && profile === "admin")
  );

  const body = (
    <>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {title ?? "Activity & Readiness"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {description ?? "Workspace readiness, your decisions, and execution outcomes."}
        </p>
      </header>
      <nav
        aria-label="Activity and readiness views"
        className="flex flex-wrap gap-x-5 border-b border-border sm:gap-x-8"
      >
        {permitted.map(({ path, label }) => (
          <Link
            key={path}
            href={path}
            aria-current={route === path ? "page" : undefined}
            className={`relative -mb-px inline-flex min-h-11 items-center text-sm focus-visible:outline-2 focus-visible:outline-ring ${route === path ? "font-semibold text-link after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-indigo-600" : "text-muted-foreground hover:text-foreground"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );

  return frame === "PLT-GOV-003" ? (
    <div
      data-uxpilot-frame="PLT-GOV-003"
      className="mx-auto flex min-h-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6"
    >
      {body}
    </div>
  ) : (
    <div
      data-uxpilot-frame="PLT-HOME-002"
      className="mx-auto flex min-h-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6"
    >
      {body}
    </div>
  );
}
