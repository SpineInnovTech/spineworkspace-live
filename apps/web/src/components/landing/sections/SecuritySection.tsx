import { Lock, Users, FileCheck, ScrollText, RotateCcw } from "lucide-react";

const FEATURES = [
  { icon: Lock, label: "Encryption" },
  { icon: Users, label: "Role-based access" },
  { icon: FileCheck, label: "Human approval workflow" },
  { icon: ScrollText, label: "Audit trails" },
  { icon: RotateCcw, label: "Rollback capability" },
];

export function SecuritySection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-10">
          Security & Governance
        </h2>
        <div className="flex flex-wrap justify-center gap-6">
          {FEATURES.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-5 py-3 rounded-lg border border-border bg-muted/30"
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="font-medium text-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
