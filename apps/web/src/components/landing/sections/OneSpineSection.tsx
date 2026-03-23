const ROWS = [
  { team: "Sales", view: "Pipeline & activity" },
  { team: "Operations", view: "Orders & revenue" },
  { team: "Customer Success", view: "Customer health" },
];

export function OneSpineSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          One Spine, Many Windows
        </h2>
        <p className="text-muted-foreground mb-10 max-w-xl mx-auto">
          Different teams see the same data differently.
        </p>
        <div className="overflow-x-auto max-w-md mx-auto">
          <table className="w-full border border-border rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-muted">
                <th className="text-left p-3 font-semibold text-foreground">Team</th>
                <th className="text-left p-3 font-semibold text-foreground">View</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ team, view }) => (
                <tr key={team} className="border-t border-border">
                  <td className="p-3 text-foreground">{team}</td>
                  <td className="p-3 text-muted-foreground">{view}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
