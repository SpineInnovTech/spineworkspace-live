import { ArrowRight, BrainCircuit, Cable, CircleUserRound, Database, Layers3 } from "lucide-react";

const layers = [
  {
    icon: CircleUserRound,
    label: "Ingress & Fabric",
    title: "OneAuth & Capability Fabric",
    description:
      "One connection per host with zero credential exposure. Connectors and MCP tool servers meet your data where it lives without rip-and-replace.",
  },
  {
    icon: Database,
    label: "Substrate",
    title: "Adaptive Spine",
    description:
      "The canonical operational graph unifying entity truth, temporal timelines, cross-system signals, and institutional memory.",
  },
  {
    icon: Layers3,
    label: "UI Surface",
    title: "Adaptive Workbench",
    description:
      "Multi-view projections (Table, Kanban, Timeline, Canvas, Executive Dashboard) assembled dynamically around role, entity, and intent.",
  },
  {
    icon: BrainCircuit,
    label: "Intelligence & Safety",
    title: "Twin & Governed Actions",
    description:
      "Contextual AI co-worker that analyzes root causes, drafts deliverables, and prepares actions gated by Rule R5 policy evaluation and human sign-off.",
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
