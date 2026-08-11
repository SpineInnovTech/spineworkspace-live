import { entityRows, type EntityRow } from "@/lib/data";

const freshnessColors = {
  live: "bg-success text-success",
  fresh: "bg-primary text-primary",
  stale: "bg-muted-foreground text-muted-foreground",
};

export function EntityTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-3 py-2 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Entity
            </th>
            <th className="hidden px-3 py-2 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:table-cell">
              Stage
            </th>
            <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Fresh
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {entityRows.map((row) => (
            <EntityRow key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EntityRow({ row }: { row: EntityRow }) {
  const fc = freshnessColors[row.freshness];
  return (
    <tr className="group cursor-pointer transition-colors hover:bg-accent/40">
      <td className="px-3 py-2.5">
        <p className="truncate font-medium text-foreground">{row.name}</p>
        <p className="font-mono text-[10px] text-muted-foreground">
          {row.type} · {row.source}
        </p>
      </td>
      <td className="hidden px-3 py-2.5 text-muted-foreground sm:table-cell">{row.stage}</td>
      <td className="px-3 py-2.5 text-right">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider bg-opacity-10 ${fc}`}
        >
          <span className={`size-1.5 rounded-full ${fc.split(" ")[0]}`} aria-hidden />
          {row.freshness}
        </span>
      </td>
    </tr>
  );
}
