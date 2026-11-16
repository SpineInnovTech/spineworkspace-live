import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, PlatformBadge, StateSurface, unbound } from "@spineworkspace/design-system/primitives";
import { CONTROL_NAV_GROUP, findDestination, type Binding } from "@/lib/navigation-catalog";
import { destinationIcon } from "@/lib/navigation-icons";

/**
 * Page chrome shared by every console module: breadcrumb, title, binding badge,
 * actions. Pages compose their body underneath; modules without a bound source
 * use `ModuleUnbound` so the empty state is truthful and names the contract.
 */
export function ConsoleCrumb({
  route,
  linkCurrent = false,
}: {
  route: string;
  linkCurrent?: boolean;
}) {
  const match = findDestination(route);
  const group = match?.group;
  const dest = match?.destination;
  const isControl = group?.id === CONTROL_NAV_GROUP.id;
  const showDestination = Boolean(dest && dest.route !== group?.route);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
      <Link href={isControl ? "/control" : "/"} className="hover:text-foreground">
        {isControl ? "Control Board" : "Platform"}
      </Link>
      {group && group.route !== "/" ? (
        <>
          <span aria-hidden>›</span>
          <Link href={group.route} className="hover:text-foreground">
            {group.label}
          </Link>
        </>
      ) : null}
      {showDestination && dest ? (
        <>
          <span aria-hidden>›</span>
          {linkCurrent ? (
            <Link href={dest.route} className="hover:text-foreground">
              {dest.label}
            </Link>
          ) : (
            <span className="text-foreground">{dest.label}</span>
          )}
        </>
      ) : null}
    </nav>
  );
}

export function ConsolePage({
  route,
  title,
  description,
  actions,
  binding,
  linkCurrent = false,
  children,
}: {
  route: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
  binding?: Binding;
  linkCurrent?: boolean;
  children: ReactNode;
}) {
  const match = findDestination(route);
  const dest = match?.destination;
  const Icon = dest && match?.group ? destinationIcon(dest.id, match.group.icon) : null;

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        variant="enterprise"
        icon={Icon ? <Icon /> : undefined}
        title={title ?? dest?.label ?? "Platform"}
        description={description ?? dest?.description}
        breadcrumb={<ConsoleCrumb route={route} linkCurrent={linkCurrent} />}
        actions={
          <>
            {dest ? <BindingBadge binding={binding ?? dest.binding} /> : null}
            {actions}
          </>
        }
      />
      <div className="flex-1 p-4 sm:p-6 lg:p-7">{children}</div>
    </div>
  );
}

export function BindingBadge({ binding }: { binding: Binding }) {
  if (binding === "bound") return <PlatformBadge variant="success">bound</PlatformBadge>;
  if (binding === "contract")
    return <PlatformBadge variant="unbound">needs contract</PlatformBadge>;
  return <PlatformBadge variant="neutral">unsupported</PlatformBadge>;
}

/** Truthful body for a module whose source is not yet bound. */
export function ModuleUnbound({ route, extra }: { route: string; extra?: ReactNode }) {
  const dest = findDestination(route)?.destination;
  const contract = dest?.contractName;
  const unsupported = dest?.binding === "unsupported";

  const state = unbound<never>(
    dest?.label ?? route,
    unsupported
      ? "No authoritative backend source exists for this module. It renders no values until an owner names the contract."
      : contract
        ? `Requires the authorized read contract "${contract}". No values are shown until it is bound.`
        : "No live source is bound to this module."
  );

  return (
    <div className="flex flex-col gap-4">
      <StateSurface
        state={state}
        bindAction={
          contract ? (
            <span className="font-mono text-sm leading-6 text-muted-foreground">
              contract: {contract}
            </span>
          ) : undefined
        }
      >
        {() => null}
      </StateSurface>
      {extra}
    </div>
  );
}
