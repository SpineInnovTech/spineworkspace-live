import type { ReactNode } from "react";
import { PageHeader } from "@spineworkspace/design-system";
import { ConnectorShell } from "./connector-shell";

export function ConnectorSubpage({
  active,
  title,
  description,
  actions,
  children,
}: {
  active: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ConnectorShell active={active}>
      <PageHeader title={title} description={description} actions={actions} />
      <div className="space-y-6 px-4 py-6 lg:px-6">{children}</div>
    </ConnectorShell>
  );
}

export function DataTable({ columns, rows }: { columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {columns.map((c) => (
              <th
                key={c}
                className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border last:border-0 hover:bg-accent/30">
              {r.map((cell, j) => (
                <td key={j} className="px-4 py-3 align-middle">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
