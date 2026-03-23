import { Link } from "react-router";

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

export function IndustryUseCasesSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Industry Use Cases
        </h2>
        <p className="text-muted-foreground mb-10 max-w-lg mx-auto">
          Before → after transformation across industries.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {INDUSTRIES.map((name) => (
            <span
              key={name}
              className="px-4 py-2 rounded-lg bg-background border border-border text-foreground text-sm font-medium"
            >
              {name}
            </span>
          ))}
        </div>
        <Link to="/use-cases" className="text-primary font-medium hover:underline">
          See use cases by role →
        </Link>
      </div>
    </section>
  );
}
