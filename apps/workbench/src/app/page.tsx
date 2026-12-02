import { headers } from "next/headers";

import { domainForHost } from "@/lib/domains";
import { allViews, landingView } from "@/lib/views";

/**
 * One Workbench runtime, thirteen domains.
 *
 * The host decides the domain; until One Auth is wired the page states the signed-out condition and shows nothing
 * else. It deliberately renders no domain data: a Workbench without a verified session must not imply content.
 */
export default async function WorkbenchHome() {
  const host = (await headers()).get("host");
  const domain = domainForHost(host);

  if (!domain) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-3 p-6">
        <h1 className="text-xl font-semibold">No Workbench on this host</h1>
        <p className="text-sm text-muted-foreground">
          <code className="text-foreground">{host ?? "unknown host"}</code> is not mapped to a domain Workbench. Attach the
          hostname to this Worker once its domain is approved; until then this route serves nothing rather than
          another domain&apos;s operational data.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 p-6">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Spine Workspace</p>
      <h1 className="text-2xl font-semibold capitalize">{domain.replace(/-/g, " ")} workbench</h1>
      <p className="max-w-xl text-sm text-muted-foreground">
        Sign in through One Auth to load your organization, workspace and role. This Workbench reads only through the
        Gateway, only what One Access grants, and shows no figures until that session exists.
      </p>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Starts at · {landingView("member", false).title}</p>
      <ul className="grid max-w-md gap-2 text-sm">
        {allViews().map((view) => (
          <li key={view.id} className="flex items-center justify-between gap-4 border-b border-border pb-2">
            <span>{view.title}</span>
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{view.requirement}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
