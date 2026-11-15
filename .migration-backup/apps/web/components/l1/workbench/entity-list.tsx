"use client";

import type * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import type { BusinessObject } from "@/lib/workspace/business-object";

interface Column {
  id: string;
  label: string;
  accessor?: string;
  sort?: (a: any, b: any) => number;
  render?: (val: any) => React.ReactNode;
}

interface EntityListProps {
  entities: BusinessObject[];
  columns: Column[];
  title?: string;
  defaultSort?: any;
  emptyMessage?: string;
  loading?: boolean;
}

export function EntityList({
  entities,
  columns,
  emptyMessage = "No items",
  loading,
}: EntityListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (entities.length === 0) {
    return <div className="p-6 text-sm text-muted-foreground">{emptyMessage}</div>;
  }

  return (
    <div className="p-4">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.id}>{col.label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {entities.map((e) => (
            <TableRow key={e.id}>
              {columns.map((col) => {
                const val = (e as any)[col.accessor || col.id];
                return (
                  <TableCell key={col.id}>
                    {col.render ? col.render(val) : String(val ?? "—")}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
