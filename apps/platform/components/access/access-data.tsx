import type { ReactNode } from "react";
import { CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, hasData, SourceStamp, StateSurface, type OperationalState } from "@spineworkspace/design-system/primitives";

export function AccessData<T>({ state, children }: { state: OperationalState<T>; children: (value: T) => ReactNode }) {
  return (
    <StateSurface state={state} compact>
      {(data) => (
        <div className="space-y-3">
          {children(data)}
          {hasData(state) ? <SourceStamp source={state.source} /> : null}
        </div>
      )}
    </StateSurface>
  );
}

export function AccessTable({
  headers, rows, empty,
}: {
  headers: string[];
  rows: { id: string; cells: ReactNode[] }[];
  empty: string;
}) {
  if (rows.length === 0) return <p className="text-sm leading-6 text-muted-foreground">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <CoreTable>
        <CoreTableHeader>
          <CoreTableRow>{headers.map((header) => <CoreTableHead key={header} scope="col">{header}</CoreTableHead>)}</CoreTableRow>
        </CoreTableHeader>
        <CoreTableBody>
          {rows.map((row) => (
            <CoreTableRow key={row.id}>
              {row.cells.map((cell, index) => <CoreTableCell key={headers[index]}>{cell}</CoreTableCell>)}
            </CoreTableRow>
          ))}
        </CoreTableBody>
      </CoreTable>
    </div>
  );
}

export function formatAccessTime(value: string | null) {
  if (!value || Number.isNaN(Date.parse(value))) return "Unreported";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}
