import { X, CheckCircle2 } from "lucide-react";

const CHAOS = [
  "CRM says one thing",
  "Finance another",
  "Conversations in chat apps",
  "Operations in spreadsheets",
  "Humans manually connect data",
];

const CLARITY = [
  "Systems stay synced",
  "Conversations update records",
  "Alerts and insights triggered automatically",
  "One source of truth",
];

export function ProblemSolutionSection() {
  return (
    <section id="problem-solution" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-12">
          Problem vs Solution
        </h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="rounded-xl border border-border bg-muted/30 p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <X className="h-5 w-5 text-destructive" />
              Today — Disconnected Chaos
            </h3>
            <ul className="space-y-2 text-muted-foreground">
              {CHAOS.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              With IntegrateWise — Connected Intelligence
            </h3>
            <ul className="space-y-2 text-foreground">
              {CLARITY.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
