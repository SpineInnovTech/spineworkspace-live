import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { domainForHost } from "@/lib/domains";
import { allViews, clear, viewById, type Role } from "@/lib/views";

/**
 * A single scoped view.
 *
 * The route exists so the shape of the Workbench is real, but it renders no domain data: without a verified role it
 * states what the view will contain and which role opens it. The role is resolved by One Access at the Gateway, not
 * here — this page only knows what it was told, and today it is told nothing.
 */
export default async function ScopedView({ params }: { params: Promise<{ view: string }> }) {
  const { view: id } = await params;
  const view = viewById(id);
  const host = (await headers()).get("host");
  const domain = domainForHost(host);
  if (!view || !domain) notFound();

  const role: Role | null = null; // replaced by the Gateway-resolved role once One Access issues a session
  const allowed = role ? clear(role, view.requirement) : false;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-5 p-6">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {domain.replace(/-/g, " ")} · {view.title}
      </p>
      <h1 className="text-2xl font-semibold">{view.title}</h1>
      <p className="max-w-xl text-sm text-muted-foreground">{view.purpose}</p>
      <dl className="grid max-w-md grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Opens for</dt>
        <dd>{view.requirement === "any" ? "any signed-in member" : view.requirement}</dd>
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
