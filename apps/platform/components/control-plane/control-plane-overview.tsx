import Link from "next/link";
import type { ReactNode } from "react";

import type { ControlPlaneRead, Figure, FigureState, PanelRow } from "@/lib/control-plane/estate";

/**
 * Control plane overview — the console's front page, wired.
 *
 * Layout follows the 1920 console frames: a KPI strip, an availability ladder, an estate table and two composition
 * panels, with the unbuilt contracts named in an aside. Every figure declares what it is: `read` from a committed
 * inventory, `declared` in configuration, or `not measured` with the contract that would fill it. Nothing here is a
 * runtime observation, and the screen says so once, in the header, rather than per tile.
 */

const INK = "text-[#0b1437]";

function StateChip({ state }: { state: FigureState }) {
  if (state === "read") {
    return (
      <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
        read
      </span>
    );
  }
  if (state === "declared") {
    return (
      <span className="rounded-full border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
        declared
      </span>
    );
  }
  return (
    <span className="rounded-full border border-dashed border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
      not measured
    </span>
  );
}

function KpiTile({ figure }: { figure: Figure }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">{figure.label}</p>
        <StateChip state={figure.state} />
      </div>
      <p
        className={`mt-2 font-mono text-3xl font-semibold leading-none tabular-nums ${figure.value === null ? "text-slate-400" : INK}`}
      >
        {figure.value === null ? "—" : figure.value.toLocaleString("en-US")}
      </p>
      <p className="mt-2 text-[11px] leading-4 text-slate-500">{figure.note}</p>
    </div>
  );
}

function Panel({
  machineKey,
  owner,
  action,
  children,
  footer,
}: {
  machineKey: string;
  owner: string;
  action?: { label: string; href: string };
  children: ReactNode;
  footer?: string;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-600">{machineKey}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-400">{owner}</span>
        </div>
        {action ? (
          <Link href={action.href} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
            {action.label} →
          </Link>
        ) : null}
      </div>
      <div className="px-4 py-3">{children}</div>
      {footer ? (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">{footer}</div>
      ) : null}
    </section>
  );
}

function ServiceRow({ row }: { row: PanelRow }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-2 pr-4 align-top">
        <span className={`text-[13px] ${INK}`}>{row.name}</span>
        <span className="block font-mono text-[10px] text-slate-400">{row.meta}</span>
      </td>
      {row.values.map((value, index) => (
        <td key={index} className="py-2 pr-4 align-top font-mono text-[11px] text-slate-600">
          {value}
        </td>
      ))}
      <td className="py-2 align-top">
        <StateChip state={row.state} />
      </td>
    </tr>
  );
}

export function ControlPlaneOverview({ read, environment }: { read: ControlPlaneRead; environment: string }) {
  const shown = read.services.slice(0, 12);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-7">
      <header className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="font-mono text-[11px] text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            Platform
          </Link>{" "}
          › Control plane
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={`text-xl font-semibold tracking-tight ${INK}`}>Control plane overview</h1>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-600">
              {environment}
            </span>
            <span className="rounded-full border border-dashed border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">
              committed inventory
            </span>
          </div>
        </div>
        <p className="max-w-3xl text-[13px] leading-5 text-slate-600">
          Integrations, capabilities, MCP servers and AI hosts for this workspace. Every figure is read from the
          repository&apos;s own inventories — none of it is a runtime observation, and anything unmeasured says which
          contract would fill it.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {read.kpis.map((figure) => (
          <KpiTile key={figure.id} figure={figure} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Panel
            machineKey="estate"
            owner="service inventory"
            action={{ label: "Service manager", href: "/operations/services" }}
            footer={`Showing ${shown.length} of ${read.services.length} workers. Regenerate with node scripts/services/build-service-inventory.mjs.`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left">
                <caption className="sr-only">Platform services with environments, bindings and release status</caption>
                <thead>
                  <tr className="border-b border-slate-200 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Worker
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Environments
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Bindings
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Release
                    </th>
                    <th scope="col" className="py-1.5 font-medium">
                      State
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((row) => (
                    <ServiceRow key={row.id} row={row} />
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel machineKey="availability_ladder" owner="estate" footer="A service is not up because it is declared.">
            <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {read.rungs.map((rung, index) => (
                <li
                  key={rung.id}
                  className={`rounded-lg border px-3 py-2 ${
                    rung.count === null ? "border-dashed border-slate-300 bg-white" : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <p className="font-mono text-[10px] text-slate-400">{String(index + 1).padStart(2, "0")}</p>
                  <p className={`mt-0.5 text-[12px] ${rung.count === null ? "text-slate-500" : INK}`}>{rung.label}</p>
                  <p className={`font-mono text-lg leading-tight ${rung.count === null ? "text-slate-400" : INK}`}>
                    {rung.count === null ? "—" : rung.count}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-4 text-slate-500">{rung.note}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4">
          <Panel machineKey="capability_surface" owner="provisioned catalog" action={{ label: "All capabilities", href: "/capabilities" }}>
            <p className={`font-mono text-2xl leading-none ${INK}`}>{read.capabilities.total}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              {read.capabilities.domains.length} domains · {read.capabilities.approvable} require approval
            </p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {read.capabilities.domains.slice(0, 8).map((domain) => (
                <li key={domain.domain} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{domain.domain}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">{domain.count}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel machineKey="host_reach" owner="connected hosts" action={{ label: "AI hosts", href: "/integrate/hosts" }}>
            <p className={`font-mono text-2xl leading-none ${INK}`}>{read.hosts.total}</p>
            <p className="mt-1 text-[11px] text-slate-500">hosts in the catalog — presence is not a connection</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
              <dt className="text-slate-500">speak MCP</dt>
              <dd className="text-right tabular-nums text-slate-700">{read.hosts.speakingMcp}</dd>
              <dt className="text-slate-500">skills</dt>
              <dd className="text-right tabular-nums text-slate-700">{read.hosts.withSkills}</dd>
              <dt className="text-slate-500">plugins</dt>
              <dd className="text-right tabular-nums text-slate-700">{read.hosts.withPlugins}</dd>
              <dt className="text-slate-500">agents</dt>
              <dd className="text-right tabular-nums text-slate-700">{read.hosts.withAgents}</dd>
            </dl>
          </Panel>

          <Panel machineKey="mcp_transport" owner="mcp registry" action={{ label: "MCP pool", href: "/capabilities/mcp-pool" }}>
            <p className={`font-mono text-2xl leading-none ${INK}`}>{read.mcp.total}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              {read.mcp.http} http · {read.mcp.stdio} stdio
            </p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {read.mcp.states.slice(0, 6).map((entry) => (
                <li key={entry.state} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{entry.state}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">{entry.count}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel machineKey="contracts_not_built" owner="gateway">
            <ul className="flex flex-col gap-2.5">
              {read.unbuilt.map((contract) => (
                <li key={contract.path}>
                  <p className="font-mono text-[11px] text-indigo-700">{contract.path}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">{contract.why}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
