"use client";

// Documents Workbench — shared documents and files organized by entity and recency.
// Surfaces files linked to accounts, deals, and projects with type classification
// and entity linkage.
//
// FIXTURE DATA — represents what the Spine knowledge plane would return.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  FileText,
  FileSpreadsheet,
  FileCheck,
  FileImage,
  Search,
  Link2,
  Download,
  Eye,
  MoreHorizontal,
  Upload,
  Filter,
} from "lucide-react";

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

const DOC_ITEMS: DocItem[] = [
  {
    id: "DOC-001",
    name: "Acme Corp — Enterprise Renewal Contract v3.pdf",
    type: "contract",
    size: "2.4 MB",
    sharedBy: "Sarah Kimura",
    sharedAt: "9:14 AM",
    entity: "Acme Corp",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    ],
    version: "v3",
  },
  {
    id: "DOC-002",
    name: "Bravo Industries — CFO Business Case.xlsx",
    type: "spreadsheet",
    size: "847 KB",
    sharedBy: "Marcus Webb",
    sharedAt: "8:52 AM",
    entity: "Bravo Industries",
    entityType: "Deal",
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
    version: "v1",
  },
  {
    id: "DOC-003",
    name: "Meridian Financial — Tier 1 Promotion Proposal.pdf",
    type: "proposal",
    size: "1.1 MB",
    sharedBy: "Twin Co-worker",
    sharedAt: "7:45 AM",
    entity: "Meridian Financial",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
    version: "v2",
  },
  {
    id: "DOC-004",
    name: "Pinnacle Group — Final Redlined Contract.pdf",
    type: "contract",
    size: "3.2 MB",
    sharedBy: "Linda Foster",
    sharedAt: "Mon",
    entity: "Pinnacle Group",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
    version: "v5",
  },
  {
    id: "DOC-005",
    name: "Q3 Pipeline Review — Board Deck.pptx",
    type: "deck",
    size: "5.6 MB",
    sharedBy: "Jordan Lee",
    sharedAt: "Mon",
    entity: "Q3 Pipeline",
    entityType: "Report",
    linkedEntities: [{ id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" }],
    version: "v1",
  },
  {
    id: "DOC-006",
    name: "Vertex Systems — SAML SSO Architecture.docx",
    type: "report",
    size: "412 KB",
    sharedBy: "Priya Nair",
    sharedAt: "Yesterday",
    entity: "Vertex Systems",
    entityType: "Account",
    linkedEntities: [{ id: "ACC-104", name: "Vertex Systems", type: "Account" }],
    version: "v2",
  },
  {
    id: "DOC-007",
    name: "CloudMatrix — Usage Telemetry Report.xlsx",
    type: "spreadsheet",
    size: "1.8 MB",
    sharedBy: "System",
    sharedAt: "8:31 AM",
    entity: "CloudMatrix Inc",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
    version: "v1",
  },
  {
    id: "DOC-008",
    name: "Nexus Dynamics — Partnership Proposal.pdf",
    type: "proposal",
    size: "1.4 MB",
    sharedBy: "David Thornton",
    sharedAt: "Yesterday",
    entity: "Nexus Dynamics",
    entityType: "Account",
    linkedEntities: [{ id: "ACC-288", name: "Nexus Dynamics", type: "Account" }],
    version: "v1",
  },
];

const TYPE_META: Record<DocType, { icon: typeof FileText; color: string }> = {
  contract: { icon: FileCheck, color: "text-violet-400" },
  spreadsheet: { icon: FileSpreadsheet, color: "text-emerald-400" },
  proposal: { icon: FileText, color: "text-blue-400" },
  deck: { icon: FileText, color: "text-amber-400" },
  image: { icon: FileImage, color: "text-pink-400" },
  report: { icon: FileText, color: "text-sky-400" },
};

export function DocumentsWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | DocType>("all");

  const filtered = DOC_ITEMS.filter((doc) => {
    if (filter !== "all" && doc.type !== filter) return false;
    if (
      search &&
      !doc.name.toLowerCase().includes(search.toLowerCase()) &&
      !doc.entity.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const FILTERS: { key: typeof filter; label: string }[] = [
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
      description="Documents shared with you, organized by entity and recency."
      entity="document"
      projection="table"
      projectionSwitcher={["table", "feed"]}
      activeProjection="table"
      savedViews={["All", "Shared with me", "By entity", "Recent"]}
      selected={null}
    >
      <div className="space-y-4">
        {/* Search + upload */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 flex-1 max-w-md">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === f.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Document list */}
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2 hidden md:table-cell">Entity</th>
                <th className="px-4 py-2 hidden sm:table-cell">Shared by</th>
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
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Icon className={cn("h-4 w-4 flex-shrink-0", meta.color)} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {doc.size} · {doc.version}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Link2 className="h-3 w-3" />
                        {doc.entity}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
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
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <FileText className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No documents found</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
