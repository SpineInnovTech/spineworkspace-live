import { FabricShell, SignedOutNotice } from "@/components/fabric-shell";
import { FABRIC_AREAS, FABRIC_MODULES, moduleHref } from "@/lib/modules";

const HOME = FABRIC_MODULES[0]!;

/** Fabric Home: the contextual data estate. Layout of record: UX Pilot PLT-SFS-001 (Store Overview). */
export default function FabricHomePage() {
  return (
    <FabricShell module={HOME}>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Spine Fabric</h1>
        <p className="text-sm text-muted-foreground">Business context, data, knowledge, memory and continuity for your organization.</p>
      </header>
      <SignedOutNotice />
      {FABRIC_AREAS.filter((area) => area !== "Home").map((area) => (
        <section key={area} aria-labelledby={`area-${area}`} className="flex flex-col gap-2">
          <h2 id={`area-${area}`} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{area}</h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {FABRIC_MODULES.filter((module) => module.area === area).map((module) => (
              <li key={module.slug}>
                <a href={moduleHref(module)} className="flex h-full flex-col gap-1 rounded-lg border border-border bg-card p-4 hover:border-primary/40">
                  <span className="font-medium text-foreground">{module.name}</span>
                  <span className="text-sm text-muted-foreground">{module.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </FabricShell>
  );
}
