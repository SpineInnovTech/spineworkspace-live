const LAYERS = [
  { name: "Your View", desc: "Personalized interface" },
  { name: "Smart Assistant", desc: "Background intelligence" },
  { name: "Business Memory", desc: "Unified data layer" },
  { name: "The Engine", desc: "Integrations layer" },
];

const SOURCES = ["Structured (CRM, ERP)", "Unstructured (emails, docs, calls)", "AI memory (past decisions)"];

export function ArchitectureSection() {
  return (
    <section id="architecture" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-12">
          Architecture / Under the Hood
        </h2>
        <div className="max-w-xl mx-auto space-y-4 mb-10">
          {LAYERS.map(({ name, desc }, i) => (
            <div key={name} className="flex items-center gap-4 p-4 rounded-lg border border-border bg-muted/30">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-foreground">{name}</p>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground mb-2">Data sources:</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {SOURCES.map((s) => (
            <li key={s} className="px-3 py-1 rounded-full bg-muted text-sm">{s}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
