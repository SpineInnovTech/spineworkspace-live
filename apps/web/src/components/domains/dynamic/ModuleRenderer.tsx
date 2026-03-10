import { getModuleData } from "./module-data";

export function ModuleRenderer({ dataKey }: { dataKey: string }) {
  const data = getModuleData(dataKey);

  if (!data) {
    return <div className="text-xs text-muted-foreground">No renderer for "{dataKey}"</div>;
  }

  if (dataKey === "tasks") {
    return (
      <div className="space-y-2">
        {data.map((t: any) => (
          <div key={t.id} className="text-xs p-2 rounded bg-secondary/40">
            {t.title}
          </div>
        ))}
      </div>
    );
  }

  if (dataKey === "activity") {
    return (
      <div className="space-y-2">
        {data.map((a: any) => (
          <div key={a.id} className="text-xs">
            {a.title}
          </div>
        ))}
      </div>
    );
  }

  if (dataKey === "revenue") {
    const latest = data[data.length - 1];
    return <div className="text-sm">ARR: ${(latest.arr / 1000000).toFixed(2)}M</div>;
  }

  if (dataKey === "integrations") {
    return (
      <div className="space-y-1">
        {data.map((i: any) => (
          <div key={i.id} className="text-xs flex justify-between">
            <span>{i.name}</span>
            <span className="text-muted-foreground">{i.status}</span>
          </div>
        ))}
      </div>
    );
  }

  return <div className="text-xs text-muted-foreground">Unsupported module data</div>;
}
