const ROWS = [
  { traditional: "Scattered data", integratewise: "Unified view" },
  { traditional: "Manual workflows", integratewise: "Connected automation" },
  { traditional: "Patchwork security", integratewise: "Built-in governance" },
  { traditional: "10 apps", integratewise: "One workspace" },
];

export function TraditionalVsSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-10">
          Traditional Tools vs IntegrateWise
        </h2>
        <div className="overflow-x-auto max-w-2xl mx-auto">
          <table className="w-full border border-border rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-muted">
                <th className="text-left p-4 font-semibold text-foreground">Traditional</th>
                <th className="text-left p-4 font-semibold text-primary">IntegrateWise</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ traditional, integratewise }) => (
                <tr key={traditional} className="border-t border-border bg-background">
                  <td className="p-4 text-muted-foreground">{traditional}</td>
                  <td className="p-4 text-foreground font-medium">{integratewise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
