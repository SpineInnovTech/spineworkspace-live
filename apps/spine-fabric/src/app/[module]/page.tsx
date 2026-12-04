import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FabricShell, SignedOutNotice } from "@/components/fabric-shell";
import { platformHref } from "@/lib/app-origins";
import { FABRIC_MODULES, findModule } from "@/lib/modules";

export const dynamicParams = false;

export function generateStaticParams() {
  return FABRIC_MODULES.filter((module) => module.slug).map((module) => ({ module: module.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const module = findModule((await params).module);
  return { title: module ? `${module.name} | Spine Fabric` : "Spine Fabric" };
}

/** One Spine Fabric module. Its screens render here once a session is wired and each design is ported. */
export default async function FabricModulePage({ params }: { params: Promise<{ module: string }> }) {
  const module = findModule((await params).module);
  if (!module) notFound();
  return (
    <FabricShell module={module}>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">{module.name}</h1>
        <p className="text-sm text-muted-foreground">{module.description}</p>
      </header>
      <SignedOutNotice />
      <section aria-labelledby="screens" className="flex flex-col gap-2">
        <h2 id="screens" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">In this module</h2>
        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
          {module.screens.map((screen) => (
            <li key={screen} className="rounded-md border border-border bg-card px-4 py-3 text-sm text-foreground">{screen}</li>
          ))}
        </ul>
      </section>
      {module.consoleRoutes.length ? (
        <section aria-labelledby="console" className="flex flex-col gap-2">
          <h2 id="console" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Until it moves here</h2>
          <p className="text-sm text-muted-foreground">
            The Platform Console still serves this module:{" "}
            {module.consoleRoutes.map((route, index) => (
              <span key={route}>
                {index > 0 ? ", " : null}
                <a href={platformHref(route)} className="text-link hover:underline">{route}</a>
              </span>
            ))}
            .
          </p>
        </section>
      ) : null}
    </FabricShell>
  );
}
