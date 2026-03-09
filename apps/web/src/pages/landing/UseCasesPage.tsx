import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

const ROLES = [
  { role: "Founder", before: "4 apps before first decision", after: "30 sec to full business picture" },
  { role: "Sales Exec", before: "15 min to answer one query", after: "30 sec to full customer context" },
  { role: "Customer Success", before: "12 days to notice champion went silent", after: "Early churn and expansion signals" },
  { role: "TAM", before: "30 min pre-call context gathering", after: "10 sec to full account context" },
  { role: "Accountant", before: "3 days of manual reconciliation", after: "60% less month-end time" },
  { role: "Factory Owner", before: "30 min for a simple status update", after: "10 sec from query to answer" },
];

const INDUSTRIES = [
  "Healthcare",
  "IT Services",
  "Manufacturing",
  "Real Estate",
  "Professional Services",
  "Education",
  "Automotive",
  "Retail",
];

export function UseCasesPage() {
  return (
    <div className="pb-20">
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Use Cases
          </h1>
          <p className="text-xl text-muted-foreground mb-10">
            Same platform. Every role. Every industry. See before → after transformation.
          </p>
        </div>
      </section>

      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">By role</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {ROLES.map(({ role, before, after }) => (
              <div
                key={role}
                className="p-6 rounded-xl border border-border bg-muted/30"
              >
                <h3 className="font-semibold text-foreground text-lg mb-4">{role}</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-destructive/90">Before:</span> {before}
                  </p>
                  <p className="text-foreground">
                    <span className="font-medium text-primary">After:</span> {after}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-6">By industry</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            IntegrateWise adapts to your domain—healthcare, IT, manufacturing, real estate, professional services, education, automotive, and retail.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {INDUSTRIES.map((name) => (
              <span
                key={name}
                className="px-4 py-2 rounded-lg bg-background border border-border text-foreground font-medium"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <Button size="lg" asChild>
            <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
