const SOURCES = ["CRM", "Finance", "Conversations", "Product data", "Support tickets"];

export function UniversalEngineSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 text-center max-w-2xl">
        <h2 className="text-3xl font-bold text-foreground mb-6">
          Universal Engine
        </h2>
        <blockquote className="text-xl text-muted-foreground border-l-4 border-primary pl-6 mb-8 text-left">
          IntegrateWise sits between your tools and connects what they know.
        </blockquote>
        <p className="text-muted-foreground mb-4">Sources of data:</p>
        <ul className="flex flex-wrap justify-center gap-2 mb-6">
          {SOURCES.map((s) => (
            <li key={s} className="px-4 py-2 rounded-lg bg-muted text-foreground">
              {s}
            </li>
          ))}
        </ul>
        <p className="font-semibold text-foreground">
          Output: One shared understanding of the business.
        </p>
      </div>
    </section>
  );
}
