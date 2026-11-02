import type { ReactNode } from "react";
import { Check, ChevronRight, Link2, PanelsTopLeft, UserRound, BriefcaseBusiness } from "lucide-react";
import { cn } from "@/lib/utils";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";

export type EntryStep = "account" | "profile" | "connect" | "workbench";

const ENTRY_STEPS: { id: EntryStep; label: string; body: string; icon: typeof Check }[] = [
  { id: "account", label: "Account", body: "Sign in or create your account", icon: UserRound },
  { id: "profile", label: "Work profile", body: "Choose the workbench you work in", icon: BriefcaseBusiness },
  { id: "connect", label: "Connect tools", body: "Decide what context to share", icon: Link2 },
  { id: "workbench", label: "Workbench", body: "Open your first records", icon: PanelsTopLeft },
];

/**
 * Pre-workspace frame that mirrors the authenticated workspace shell
 * (components/shell/ia-app-shell.tsx): window chrome, navy rail, white top
 * bar and ice canvas — so sign-in and setup read as the same product.
 */
export function EntryShell({
  step,
  crumb,
  actions,
  footer,
  homeHref = "/",
  children,
}: {
  step: EntryStep;
  crumb: string;
  actions?: ReactNode;
  footer?: ReactNode;
  homeHref?: string;
  children: ReactNode;
}) {
  const activeIndex = ENTRY_STEPS.findIndex((item) => item.id === step);

  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <div aria-hidden="true" className="flex h-8 shrink-0 select-none items-center gap-3 bg-chrome px-4">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#FF5F56]" />
          <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
          <span className="size-2.5 rounded-full bg-[#27C93F]" />
        </span>
        <span className="font-mono text-[11px] font-medium tracking-wider text-chrome-foreground">
          SpineWorkspace
        </span>
      </div>

      <div data-auth-layout className="flex min-h-0 flex-1">
        <aside className="hidden w-[17rem] shrink-0 flex-col lg:flex lg:bg-sidebar">
          <div className="flex h-14 items-center border-b border-sidebar-border px-4">
            <PlatformBrandLink
              href={homeHref}
              className="[&_svg_rect]:block"
              wordmarkClassName="text-sidebar-accent-foreground"
            />
          </div>
          <nav aria-label="Setup progress" className="flex flex-1 flex-col gap-1 px-3 py-5">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground">
              Set up your workspace
            </p>
            <ol className="flex flex-col gap-1">
              {ENTRY_STEPS.map((item, index) => {
                const done = index < activeIndex;
                const current = index === activeIndex;
                const Icon = done ? Check : item.icon;
                return (
                  <li
                    key={item.id}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "relative flex items-start gap-3 rounded-md px-3 py-2.5",
                      current
                        ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
                        : "text-sidebar-foreground"
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn("mt-0.5 size-4 shrink-0", done && "text-primary")}
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[13px] font-medium">
                        {item.label}
                        {done ? <span className="sr-only"> (done)</span> : null}
                      </span>
                      <span className="text-xs leading-5 text-sidebar-foreground">{item.body}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
          <p className="border-t border-sidebar-border px-6 py-4 text-[11px] text-sidebar-foreground">
            SpineWorkspace · by Spine InnovTech
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-canvas">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-topbar-border bg-card px-4 md:px-6">
            <PlatformBrandLink href={homeHref} className="lg:hidden" wordmarkClassName="hidden sm:inline" />
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
              <span className="text-muted-foreground">Workspace</span>
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              <span aria-current="page" className="truncate font-medium text-foreground">
                {crumb}
              </span>
            </nav>
            <div className="flex-1" />
            {actions}
          </header>

          <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
            {children}
          </div>

          {footer ? (
            <footer className="flex flex-wrap items-center justify-center gap-x-5 border-t border-topbar-border bg-card px-4 text-xs text-muted-foreground">
              {footer}
            </footer>
          ) : null}
        </div>
      </div>
    </main>
  );
}
