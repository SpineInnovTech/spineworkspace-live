import { useState } from "react";
import { Search, Plus, Eye, Edit3, MoreHorizontal } from "lucide-react";

interface PageItem {
  id: string;
  title: string;
  slug: string;
  status: "published" | "draft" | "scheduled";
  seoScore: number;
  views: number;
}

const pages: PageItem[] = [
  { id: "p1", title: "Home", slug: "/", status: "published", seoScore: 92, views: 12450 },
  { id: "p2", title: "Pricing", slug: "/pricing", status: "published", seoScore: 88, views: 8900 },
  { id: "p3", title: "Case Study: TechServe", slug: "/case-studies/techserve", status: "draft", seoScore: 45, views: 0 },
];

export function PagesView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = pages.filter((p) => {
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2>Pages</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage website pages with SEO scoring</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm">
          <Plus className="w-4 h-4" /> New Page
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search pages..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-secondary rounded-md text-sm border-none outline-none cursor-pointer">
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="text-left py-2.5 px-4 text-xs text-muted-foreground">Page</th>
              <th className="text-center py-2.5 px-4 text-xs text-muted-foreground">Status</th>
              <th className="text-center py-2.5 px-4 text-xs text-muted-foreground">SEO</th>
              <th className="text-right py-2.5 px-4 text-xs text-muted-foreground">Views</th>
              <th className="text-right py-2.5 px-4 text-xs text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((page) => (
              <tr key={page.id} className="border-b border-border/50 hover:bg-secondary/30">
                <td className="py-3 px-4">
                  <div className="font-medium">{page.title}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">{page.slug}</div>
                </td>
                <td className="py-3 px-4 text-center"><span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{page.status}</span></td>
                <td className="py-3 px-4 text-center">{page.seoScore}</td>
                <td className="py-3 px-4 text-right text-muted-foreground">{page.views.toLocaleString()}</td>
                <td className="py-3 px-4 text-right">
                  <div className="flex gap-1 justify-end">
                    <button className="p-1.5 rounded hover:bg-secondary"><Eye className="w-3.5 h-3.5 text-muted-foreground" /></button>
                    <button className="p-1.5 rounded hover:bg-secondary"><Edit3 className="w-3.5 h-3.5 text-muted-foreground" /></button>
                    <button className="p-1.5 rounded hover:bg-secondary"><MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
