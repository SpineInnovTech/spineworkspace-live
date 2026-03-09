const FLOW = ["Trigger", "Signal", "Suggested Action", "Human Approval"];
const EXAMPLE = [
  "Customer misses payment",
  "Support ticket open",
  "System detects churn risk",
  "Suggests notifying account manager",
  "Human approves",
];

export function SignalEngineSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-4">
          Example Workflow (Signal Engine)
        </h2>
        <p className="text-center text-muted-foreground mb-8">
          The loop: {FLOW.join(" → ")}
        </p>
        <div className="max-w-md mx-auto space-y-2">
          {EXAMPLE.map((step, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30"
            >
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-sm flex items-center justify-center font-medium">
                {i + 1}
              </span>
              <span className="text-foreground">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
