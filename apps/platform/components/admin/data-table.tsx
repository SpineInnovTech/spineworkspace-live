import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  cn,
} from "@spineworkspace/design-system";

export interface DataTableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => ReactNode;
  align?: "left" | "center" | "right";
}

interface DataTableProps<T extends Record<string, unknown>> {
  columns: DataTableColumn<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  actions?: (row: T) => ReactNode;
  striped?: boolean;
  hoverable?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  onRowClick,
  actions,
  striped = false,
  hoverable = true,
  emptyMessage = "No data available",
}: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <CoreTable>
        <CoreTableHeader>
          <CoreTableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((col) => (
              <CoreTableHead
                key={String(col.key)}
                className={cn(
                  "px-5 py-3.5 font-semibold uppercase tracking-wider",
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center"
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-1",
                    col.align === "right" && "justify-end",
                    col.align === "center" && "justify-center"
                  )}
                >
                  {col.label}
                  {col.sortable ? (
                    <span className="ml-0.5 flex flex-col text-muted-foreground/50" aria-hidden>
                      <ChevronUp className="-mb-0.5 size-2.5" />
                      <ChevronDown className="size-2.5" />
                    </span>
                  ) : null}
                </div>
              </CoreTableHead>
            ))}
            {actions ? (
              <CoreTableHead className="px-5 py-3.5 text-right font-semibold uppercase tracking-wider">
                Actions
              </CoreTableHead>
            ) : null}
          </CoreTableRow>
        </CoreTableHeader>
        <CoreTableBody>
          {data.length === 0 ? (
            <CoreTableRow>
              <CoreTableCell
                colSpan={columns.length + (actions ? 1 : 0)}
                className="px-5 py-12 text-center text-sm text-muted-foreground"
              >
                {emptyMessage}
              </CoreTableCell>
            </CoreTableRow>
          ) : (
            data.map((row, index) => (
              <CoreTableRow
                key={index}
                className={cn(
                  striped && index % 2 === 0 && "bg-muted/20",
                  !hoverable && "hover:bg-transparent",
                  onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                )}
                onClick={() => onRowClick?.(row)}
                onKeyDown={onRowClick ? (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onRowClick(row);
                  }
                } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
              >
                {columns.map((col) => (
                  <CoreTableCell
                    key={String(col.key)}
                    className={cn(
                      "px-5 py-3.5 text-foreground",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center"
                    )}
                  >
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? "")}
                  </CoreTableCell>
                ))}
                {actions ? (
                  <CoreTableCell className="px-5 py-3.5 text-right">{actions(row)}</CoreTableCell>
                ) : null}
              </CoreTableRow>
            ))
          )}
        </CoreTableBody>
      </CoreTable>
    </div>
  );
}
