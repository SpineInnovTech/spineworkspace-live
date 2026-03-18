/**
 * Personal Bookmarks View — Saved links and references
 */
import { useState } from "react";
import { Bookmark, ExternalLink, Plus, Search, Tag } from "lucide-react";

const MOCK_BOOKMARKS = [
  {
    id: "BM-001",
    title: "Salesforce API Documentation",
    url: "https://developer.salesforce.com/docs",
    category: "reference",
    tags: ["api", "salesforce"],
    addedAt: "Jan 15",
  },
  {
    id: "BM-002",
    title: "MuleSoft Anypoint Platform",
    url: "https://anypoint.mulesoft.com",
    category: "tools",
    tags: ["mulesoft", "platform"],
    addedAt: "Jan 20",
  },
  {
    id: "BM-003",
    title: "APAC Growth Strategy Deck",
    url: "https://docs.google.com/...",
    category: "internal",
    tags: ["strategy", "apac"],
    addedAt: "Feb 1",
  },
  {
    id: "BM-004",
    title: "Revenue Operations Playbook",
    url: "https://notion.so/revops-playbook",
    category: "playbook",
    tags: ["revops", "process"],
    addedAt: "Feb 5",
  },
];

export function BookmarksView() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = ["all", ...new Set(MOCK_BOOKMARKS.map((b) => b.category))];
  const filtered = MOCK_BOOKMARKS.filter((b) => {
    if (
      search &&
      !b.title.toLowerCase().includes(search.toLowerCase()) &&
      !b.tags.some((t) => t.includes(search.toLowerCase()))
    )
      return false;
    if (categoryFilter !== "all" && b.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Bookmarks</h1>
          <p className="text-sm text-muted-foreground">Your saved links and references</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bookmarks..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border bg-background text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border bg-background text-sm"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3">
        {filtered.map((b) => (
          <a
            key={b.id}
            href={b.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 rounded-xl border bg-card hover:border-primary/30 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-foreground group-hover:text-primary truncate">
                {b.title}
              </div>
              <div className="text-xs text-muted-foreground truncate mt-0.5">{b.url}</div>
              <div className="flex flex-wrap gap-1 mt-2">
                {b.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-muted text-muted-foreground"
                  >
                    <Tag className="w-2.5 h-2.5" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
          </a>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm font-medium">No bookmarks found</p>
          <p className="text-xs mt-1">Add bookmarks to save links for quick access</p>
        </div>
      )}
    </div>
  );
}
