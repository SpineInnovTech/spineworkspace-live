import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { domainForHost } from "@/lib/domains";
import { summarise, workbenchFor } from "@/lib/registry";

/**
 * One Workbench runtime, thirteen domains.
 *
 * The host picks the domain; the domain registry decides what can be rendered. Until One Auth is wired the page
 * states the signed-out condition and shows the domain's structure only — views, entities and KPIs by name, with
 * every data region reading `not observed`. A Workbench without a verified session must not imply content.
 */
export default async function WorkbenchHome() {
  const host = (await headers()).get("host");
  const domain = domainForHost(host);

  if (!domain) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-3 p-6">
        <h1 className="text-xl font-semibold">No Workbench on this host</h1>
        <p className="text-sm text-muted-foreground">
          <code className="text-foreground">{host ?? "unknown host"}</code> is not mapped to a domain Workbench.
          Attach the hostname to this Worker once its domain is approved; until then this route serves nothing
          rather than another domain&apos;s operational data.
        </p>
      </main>
    );
  }

  const definition = workbenchFor(domain);
  // A domain that has a host but no definition is a registry defect, not a page.
  if (!definition) notFound();
  const summary = summarise(domain);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
          Spine Workspace · {summary.code} · {summary.slug}
        </p>
        <h1 className="text-2xl font-semibold">{definition.manifest.title}</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{definition.manifest.description}</p>
        <p className="text-xs text-muted-foreground">
          Signed out · sign in through One Auth to load your organization, workspace and role. Every figure below
          reads <span className="font-mono">not observed</span> until that session exists.
        </p>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Views</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {definition.views.map((view) => (
            <li key={view.id} className="rounded-lg border border-border p-3">
              <Link className="text-sm font-medium underline-offset-4 hover:underline" href={view.path}>
                {view.label}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">{view.description}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                {view.kind} · {view.entity}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Entities</h2>
          <ul className="flex flex-col gap-2">
            {definition.entities.map((entity) => (
              <li key={entity.type} className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
                <span className="text-sm">{entity.pluralLabel}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {entity.fields.length} fields · not observed
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">KPIs</h2>
          <ul className="flex flex-col gap-2">
            {definition.kpis.map((kpi) => (
              <li key={kpi.id} className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
                <span className="text-sm">{kpi.label}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {kpi.unit} · {kpi.source} · not observed
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="text-xs text-muted-foreground">
        {definition.roles.length} role{definition.roles.length === 1 ? "" : "s"} ·{" "}
        {definition.capabilities.length} capabilit{definition.capabilities.length === 1 ? "y" : "ies"} ·{" "}
        {definition.twins.length} twin{definition.twins.length === 1 ? "" : "s"} · {definition.workflows.length}{" "}
        workflow{definition.workflows.length === 1 ? "" : "s"}
      </footer>
    </main>
  );
}
