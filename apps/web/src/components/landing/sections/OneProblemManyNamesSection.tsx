const EXAMPLES = [
  { persona: "Modern professional", pain: "context switching" },
  { persona: "Shopkeeper", pain: "memory loss" },
  { persona: "Doctor", pain: "fragmented patient history" },
  { persona: "Student", pain: "scattered knowledge" },
  { persona: "Freelancer", pain: "lost leads" },
  { persona: "Small business", pain: "financial mismatch" },
];

export function OneProblemManyNamesSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          One Problem, Many Names
        </h2>
        <p className="text-muted-foreground mb-10 max-w-xl mx-auto">
          Fragmentation exists everywhere.
        </p>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {EXAMPLES.map(({ persona, pain }) => (
            <div
              key={persona}
              className="p-4 rounded-lg border border-border bg-background text-left"
            >
              <span className="font-medium text-foreground">{persona}</span>
              <span className="text-muted-foreground"> → </span>
              <span className="text-muted-foreground">{pain}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
