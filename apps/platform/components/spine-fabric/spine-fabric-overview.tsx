import Link from "next/link";
import type { ReactNode } from "react";

import type { Figure, FigureState, SpineFabricRead } from "@/lib/spine-fabric/estate";

/**
 * Spine Fabric store overview (PLT-SFS-001).
 *
 * The store has fifteen approved screens and no contract, so this renders the one thing that is true: which services
 * implement it, how far they are through release, which capabilities advertise context, and which of the fifteen
 * surfaces exist as design only. Store-level figures are absent on purpose — an em dash with the contract named is
 * honest, a zero is a lie about an empty store.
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

export function SpineFabricOverview({ read }: { read: SpineFabricRead }) {
  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-7">
      <header className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="font-mono text-[11px] text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            Platform
          </Link>{" "}
          › Spine Fabric
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={`text-xl font-semibold tracking-tight ${INK}`}>Spine Fabric store</h1>
          <span className="rounded-full border border-dashed border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">
            15 designs · 0 built
          </span>
        </div>
        <p className="max-w-3xl text-[13px] leading-5 text-slate-600">
          The store that holds governed business context: JSONB collections, canonical entities, relationships, schemas,
          projections, objects and vector indexes. Fifteen screens are approved for it and none exists yet, so this page
          reports only what the repository can prove — the services that implement the store and how far each has got.
          Record counts, entities and index state are unmeasured: the contract that would serve them does not exist.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {read.kpis.map((figure) => (
          <KpiTile key={figure.id} figure={figure} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Panel
            machineKey="store_estate"
            owner="service inventory"
            footer={`${read.serviceCount} services matched from the estate. Regenerate with node scripts/services/build-service-inventory.mjs.`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[38rem] text-left">
                <caption className="sr-only">Services implementing the Spine Fabric store</caption>
                <thead>
                  <tr className="border-b border-slate-200 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500">
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Service
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Environments
                    </th>
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Bindings
                    </th>
                    <th scope="col" className="py-1.5 font-medium">
                      Release
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {read.services.map((service) => (
                    <tr key={service.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-4 align-top">
                        <span className={`text-[13px] ${INK}`}>{service.worker}</span>
                        <span className="block font-mono text-[10px] text-slate-400">{service.config}</span>
                      </td>
                      <td className="py-2 pr-4 align-top font-mono text-[11px] text-slate-600">{service.environments}</td>
                      <td className="py-2 pr-4 align-top font-mono text-[11px] text-slate-600">{service.bindings}</td>
                      <td className="py-2 align-top">
                        {service.releaseUnit ? (
                          <span className="text-[12px] text-slate-700">release unit</span>
                        ) : (
                          <span className="text-[12px] text-[#e11d48]">outside pipeline</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel
            machineKey="store_surfaces"
            owner="approved frames"
            footer="Design coverage only. No route under /spine-fabric renders any of these yet."
          >
            <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {read.surfaces.map((surface) => (
                <li key={surface.code} className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-slate-700">{surface.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">{surface.code.replace("PLT-SFS-", "SFS-")}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4">
          <Panel machineKey="context_capabilities" owner="provisioned catalog">
            <p className={`font-mono text-2xl leading-none ${INK}`}>{read.contextCapabilities}</p>
            <p className="mt-1 text-[11px] text-slate-500">capabilities advertising the context domain</p>
            <Link href="/capabilities" className="mt-3 inline-flex text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Every capability →
            </Link>
          </Panel>

          <Panel machineKey="unmeasured_store" owner="contracts not built">
            <ul className="flex flex-col gap-2.5">
              {read.unmeasured.map((item) => (
                <li key={item.contract}>
                  <p className="text-[12px] text-slate-700">{item.fact}</p>
                  <p className="font-mono text-[10px] text-indigo-700">{item.contract}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel machineKey="why_this_page_is_thin" owner="honesty rule">
            <p className="text-[11px] leading-4 text-slate-500">
              A store screen without a store read would have to invent record counts, entity totals and index freshness.
              Those are the numbers an operator would act on, so they stay blank and name their contract instead.
            </p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
