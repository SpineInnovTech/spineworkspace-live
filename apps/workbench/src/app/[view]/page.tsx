import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { domainForHost } from "@/lib/domains";
import { summarise, workbenchFor } from "@/lib/registry";
import { allViews, clear, viewById, type Role } from "@/lib/views";

/**
 * A single view on a domain host.
 *
 * Two registries answer here. A **domain view** comes from the domain's own definition (e.g. `people/roster`), and
 * renders the entity it declares — columns present, rows absent until a session exists. The four **generic views**
 * (onboarding, connections, work, team) predate the registry and stay reachable for any domain, gated by role.
 *
 * The role is resolved by One Access at the Gateway, never here; today this page is told nothing, so it renders the
 * signed-out condition rather than a table that implies content.
 */
export default async function DomainView({ params }: { params: Promise<{ view: string }> }) {
  const { view: slug } = await params;
  const host = (await headers()).get("host");
  const domain = domainForHost(host);
  if (!domain) notFound();

  const definition = workbenchFor(domain);
  if (!definition) notFound();

  const domainView = definition.views.find((candidate) => candidate.path.replace(/^\//, "") === slug);
  if (domainView) {
    const entity = definition.entities.find((candidate) => candidate.type === domainView.entity);
    const summary = summarise(domain);
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-6">
        <nav className="text-xs text-muted-foreground">
          <Link className="underline-offset-4 hover:underline" href="/">
            {summary.code} {definition.manifest.title}
          </Link>{" "}
          / {domainView.label}
        </nav>
        <header className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">{domainView.label}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{domainView.description}</p>
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            {domainView.kind} · entity {domainView.entity}
            {domainView.requiredPermissions?.length
              ? ` · requires ${domainView.requiredPermissions.join(", ")}`
              : ""}
          </p>
        </header>
        <section className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                {(entity?.fields ?? [{ id: domainView.entity, label: domainView.entity }]).map((field) => (
                  <th key={field.id} className="px-3 py-2 font-medium">
                    {field.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  className="px-3 py-6 text-muted-foreground"
                  colSpan={Math.max(entity?.fields.length ?? 1, 1)}
                >
                  Signed out · no rows read. Sign in through One Auth; the Workbench reads only through the Gateway
                  and only what One Access grants.
                </td>
              </tr>
            </tbody>
          </table>
        </section>
        <p className="text-xs text-muted-foreground">
          Source of truth: <span className="font-mono">{entity?.type ?? domainView.entity}</span>. Renders{" "}
          <span className="font-mono">not observed</span> until the Platform serves this projection.
        </p>
      </main>
    );
  }

  const generic = viewById(slug);
  if (!generic) notFound();

  const role: Role | null = null; // replaced by the Gateway-resolved role once One Access issues a session
  const allowed = role ? clear(role, generic.requirement) : false;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-5 p-6">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {domain.replace(/-/g, " ")} · {generic.title}
      </p>
      <h1 className="text-2xl font-semibold">{generic.title}</h1>
      <p className="max-w-xl text-sm text-muted-foreground">{generic.purpose}</p>
      <dl className="grid max-w-md grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Opens for</dt>
        <dd>{generic.requirement === "any" ? "any signed-in member" : generic.requirement}</dd>
        <dt className="text-muted-foreground">Your role</dt>
        <dd>{role ?? "not established"}</dd>
        <dt className="text-muted-foreground">Access</dt>
        <dd>{allowed ? "granted" : "requires sign-in"}</dd>
      </dl>
      <nav className="flex flex-wrap gap-3 text-sm">
        {allViews().map((entry) => (
          <a key={entry.id} className="underline underline-offset-4" href={`/${entry.id}`}>
            {entry.title}
          </a>
        ))}
      </nav>
    </main>
  );
}
