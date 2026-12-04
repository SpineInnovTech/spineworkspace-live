import Link from "next/link";
import type { ReactNode } from "react";

import type { CatalogRow, Figure, FigureState, IntegrationRead } from "@/lib/integrations/estate";

/**
 * Integration inventory — the curated catalog under the Integration Manager.
 *
 * The frame's tabs are Connectors · Connected accounts · Authentication · Data sources · Connection health ·
 * Synchronization. Only the first can be filled honestly today, so it is the only one rendered: the other five need
 * contracts that do not exist, and inventing them would put unverified numbers on a governance surface. Instead the
 * screen states the catalog truth — curated, vetted, and not connected — and names the contracts that would move it.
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

function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "accent" | "dashed" }) {
  const className =
    tone === "accent"
      ? "border-indigo-100 bg-indigo-50 text-indigo-700"
      : tone === "dashed"
        ? "border-dashed border-slate-300 bg-white text-slate-500"
        : "border-slate-200 bg-slate-50 text-slate-600";
  return (
    <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] ${className}`}>
      {children}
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
  children,
  footer,
}: {
  machineKey: string;
  owner: string;
  children: ReactNode;
  footer?: string;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-600">{machineKey}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-400">{owner}</span>
        </div>
      </div>
      <div className="px-4 py-3">{children}</div>
      {footer ? (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">{footer}</div>
      ) : null}
    </section>
  );
}

function ConnectorRow({ row }: { row: CatalogRow }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-2 pr-4 align-top">
        <span className={`text-[13px] ${INK}`}>{row.name}</span>
        <span className="block font-mono text-[10px] text-slate-400">{row.meta}</span>
      </td>
      <td className="py-2 pr-4 align-top">
        <span className="flex flex-wrap gap-1">
          {row.tags.length > 0 ? row.tags.map((tag) => <Badge key={tag}>{tag}</Badge>) : <span className="text-[11px] text-slate-400">—</span>}
        </span>
      </td>
      <td className="py-2 pr-4 align-top">
        <Badge tone={row.vetting === "listed" ? "accent" : "slate"}>{row.vetting ?? "unvetted"}</Badge>
      </td>
      <td className="py-2 align-top">
        <Badge tone="dashed">{row.status ?? "unknown"}</Badge>
      </td>
    </tr>
  );
}

export function IntegrationInventory({ read }: { read: IntegrationRead }) {
  const connectors = read.connectors.slice(0, 14);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-7">
      <header className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="font-mono text-[11px] text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            Platform
          </Link>{" "}
          ›{" "}
          <Link href="/integrate" className="hover:text-slate-700">
            Integration Manager
          </Link>{" "}
          › Inventory
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={`text-xl font-semibold tracking-tight ${INK}`}>Integration inventory</h1>
          <div className="flex items-center gap-2">
            <Badge tone="dashed">curated {read.sources.curatedAt ?? "unknown"}</Badge>
            <Link href="/integrate" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Verified authorizations →
            </Link>
          </div>
        </div>
        <p className="max-w-3xl text-[13px] leading-5 text-slate-600">
          What Spine is prepared to integrate, read from the curated catalog. Every connector here is
          <span className="font-mono"> not_connected</span>: the catalog says so for all {read.connectorCount}, and no
          contract exists that could prove otherwise. Nothing on this page is a runtime observation.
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
            machineKey="connector_catalog"
            owner="catalog-curation"
            footer={`Showing ${connectors.length} of ${read.connectorCount} curated connectors. Regenerate with node scripts/integrations/build-integration-inventory.mjs.`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left">
                <caption className="sr-only">Curated connectors with vetting state and connection state</caption>
                <thead>
                  <tr className="border-b border-slate-200 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Connector
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Departments
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Vetting
                    </th>
                    <th scope="col" className="py-1.5 font-medium">
                      Connection
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {connectors.map((row) => (
                    <ConnectorRow key={row.id} row={row} />
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel machineKey="catalog_categories" owner="curated">
            <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {read.categories.slice(0, 10).map((category) => (
                <li key={category.category} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{category.category}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">{category.count}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4">
          <Panel machineKey="mcp_servers" owner="catalog-curation">
            <ul className="flex flex-col gap-2">
              {read.mcpServers.map((server) => (
                <li key={server.id} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{server.name}</span>
                  <span className="flex items-center gap-1.5">
                    <Badge tone="dashed">{server.status ?? "unknown"}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel machineKey="ai_hosts" owner="placement" footer="Presence in the catalog is not a connection.">
            <ul className="flex flex-col gap-1.5">
              {read.aiHosts.map((host) => (
                <li key={host.name} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{host.name}</span>
                  <Badge tone="dashed">{host.status ?? "unknown"}</Badge>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel machineKey="host_adapters" owner="discovery">
            <ul className="flex flex-col gap-1.5">
              {read.adapters.slice(0, 8).map((adapter) => (
                <li key={adapter.id} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{adapter.id}</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {adapter.kind ?? "kind?"} · {adapter.mcpPaths} mcp paths
                  </span>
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
