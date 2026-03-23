const COMPARISON = [
  { category: "Automation tools (Zapier)", role: "Move data" },
  { category: "CRMs", role: "Store records" },
  { category: "AI Agents", role: "Complete tasks" },
  { category: "IntegrateWise", role: "Creates understanding", highlight: true },
];

const IDEAS = [
  "Cross-tool context",
  "Workspace intelligence",
  "Persistent business memory",
  "Human approvals",
];

export function DifferentiationSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-12">
          Others move data. IntegrateWise creates understanding.
        </h2>
        <div className="max-w-2xl mx-auto space-y-4 mb-10">
          {COMPARISON.map(({ category, role, highlight }) => (
            <div
              key={category}
              className={`flex justify-between items-center p-4 rounded-lg border ${
                highlight ? "border-primary bg-primary/10" : "border-border bg-muted/30"
              }`}
            >
              <span className={highlight ? "font-semibold text-foreground" : "text-muted-foreground"}>
                {category}
              </span>
              <span className={highlight ? "font-semibold text-primary" : "text-foreground"}>
                {role}
              </span>
            </div>
          ))}
        </div>
        <ul className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
          {IDEAS.map((item) => (
            <li key={item} className="px-3 py-1 rounded-full bg-muted">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
