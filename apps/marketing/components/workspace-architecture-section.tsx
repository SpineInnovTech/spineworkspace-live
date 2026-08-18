import { ArrowRight, BrainCircuit, Cable, CircleUserRound, Database, Layers3 } from "lucide-react";

const layers = [
  {
    icon: CircleUserRound,
    label: "Entry",
    title: "One Auth",
    description:
      "Host-controlled authentication is the entry to the ecosystem. Connect a host once; the connected capabilities become projections in the host.",
  },
  {
    icon: Cable,
    label: "Product package",
    title: "Discovery → capability",
    description:
      "Discovery, Spine cache, business context, loader, normalizer, MCP Connector, and tool capability turn connected systems into usable product surface.",
  },
  {
    icon: Layers3,
    label: "Product",
    title: "User Workbench",
    description:
      "A human-facing workspace that projects the right context, actions, and approvals around the work that matters now.",
  },
  {
    icon: BrainCircuit,
    label: "Platform backend",
    title: "Services + intelligence",
    description:
      "Packages, services, AI, agents, memory, and pipelines organize the workspace without making the AI the authority.",
  },
];

export function WorkspaceArchitectureSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/[0.08] bg-[#080c11] px-6 py-24 text-white sm:px-10 lg:px-16 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300/80">
            The system behind the surface
          </p>
          <h2 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.05em] text-white sm:text-6xl">
            A workspace that organizes itself around the work.
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-white/55 sm:text-lg">
            IntegrateWise is not a database with an AI layer attached. It is a collaborative
            environment where humans and AI continuously structure work, context, and capabilities
            around evolving goals.
          </p>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/[0.1] bg-white/[0.1] md:grid-cols-2 lg:grid-cols-4">
          {layers.map(({ icon: Icon, label, title, description }, index) => (
            <article
              key={title}
              className="group bg-[#0b1016] p-7 transition-colors hover:bg-[#101821] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <Icon aria-hidden="true" className="h-5 w-5 text-emerald-300" strokeWidth={1.7} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
                  {label}
                </span>
              </div>
              <h3 className="mt-12 text-xl font-semibold tracking-[-0.03em] text-white">{title}</h3>
              <p className="mt-4 text-sm leading-6 text-white/48">{description}</p>
              {index < layers.length - 1 ? (
                <ArrowRight
                  aria-hidden="true"
                  className="mt-8 hidden h-4 w-4 text-emerald-300/50 lg:block"
                />
              ) : (
                <Database aria-hidden="true" className="mt-8 h-4 w-4 text-emerald-300/50" />
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
