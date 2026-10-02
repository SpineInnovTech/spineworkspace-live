"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  Download,
  Eye,
  FileCheck,
  FileImage,
  FileSpreadsheet,
  FileText,
  Filter,
  Link2,
  MoreHorizontal,
  Search,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type DocType = "contract" | "spreadsheet" | "proposal" | "deck" | "image" | "report";

interface DocItem {
  id: string;
  name: string;
  type: DocType;
  size: string;
  sharedBy: string;
  sharedAt: string;
  entity: string;
  entityType: string;
  linkedEntities: { id: string; name: string; type: string }[];
  version: string;
}

const TYPE_META: Record<DocType, { icon: LucideIcon; color: string }> = {
  contract: { icon: FileCheck, color: "text-violet-400" },
  spreadsheet: { icon: FileSpreadsheet, color: "text-emerald-400" },
  proposal: { icon: FileText, color: "text-blue-400" },
  deck: { icon: FileText, color: "text-amber-400" },
  image: { icon: FileImage, color: "text-pink-400" },
  report: { icon: FileText, color: "text-sky-400" },
};

export function DocumentsWorkbench({ destination }: { destination: ProjectionDestination }) {
  void destination;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | DocType>("all");
  const [documents] = useState<DocItem[]>([]);

  const filtered = documents.filter((doc) => {
    if (filter !== "all" && doc.type !== filter) return false;
    if (
      search &&
      !doc.name.toLowerCase().includes(search.toLowerCase()) &&
      !doc.entity.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filters: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "contract", label: "Contracts" },
    { key: "spreadsheet", label: "Spreadsheets" },
    { key: "proposal", label: "Proposals" },
    { key: "deck", label: "Decks" },
    { key: "report", label: "Reports" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Documents"]}
      title="Documents"
      description="Documents from your connected records, organized by entity and recency."
      entity="document"
      projection="table"
      projectionSwitcher={["table", "feed"]}
      activeProjection="table"
      savedViews={["All", "Shared with me", "By entity", "Recent"]}
      selected={null}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex max-w-md flex-1 items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search documents..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {filters.map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === item.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
          <Button variant="ghost" size="sm" className="ml-auto gap-1.5 text-xs">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </Button>
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2">Name</th>
                <th className="hidden px-4 py-2 md:table-cell">Entity</th>
                <th className="hidden px-4 py-2 sm:table-cell">Shared by</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => {
                const meta = TYPE_META[doc.type];
                const Icon = meta.icon;

                return (
                  <tr
                    key={doc.id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Icon className={cn("h-4 w-4 flex-shrink-0", meta.color)} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{doc.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {doc.size} · {doc.version}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Link2 className="h-3 w-3" />
                        {doc.entity}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="text-xs text-muted-foreground">{doc.sharedBy}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{doc.sharedAt}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" title="Preview">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" title="Download">
                          <Download className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <FileText className="h-6 w-6 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No documents yet</p>
              <p className="max-w-sm text-xs text-muted-foreground/70">
                Documents are not yet connected for this workspace.
              </p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
