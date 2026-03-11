/**
 * Knowledge Hub — Centralized knowledge from all sources
 * UI design from Modern SaaS Design (Copy) (Copy) workspace/knowledge-hub.tsx
 * Adapted to IntegrateWise design tokens (dark theme).
 */
import { BookOpen, FileText, Link2, Download } from "lucide-react";

const KNOWLEDGE_ITEMS = [
  {
    id: 1,
    title: "Product Documentation",
    type: "Document",
    source: "Notion",
    updated: "2 days ago",
  },
  {
    id: 2,
    title: "Customer Playbooks",
    type: "Playbook",
    source: "Drive",
    updated: "1 week ago",
  },
  {
    id: 3,
    title: "Q1 Strategy Deck",
    type: "Presentation",
    source: "Drive",
    updated: "3 weeks ago",
  },
];

export function KnowledgeHubView() {
  return (
    <div className="p-6 md:p-8 min-h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-[var(--iw-purple)]" />
          Knowledge Hub
        </h1>
        <p className="text-sm text-[var(--iw-text-secondary)] mb-8">
          Centralized knowledge from all your sources
        </p>

        <div className="space-y-4">
          {KNOWLEDGE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl p-6 border border-white/10 bg-[var(--iw-bg-secondary)] hover:border-white/15 transition-colors flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <FileText className="w-6 h-6 text-[var(--iw-purple)] flex-shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-bold text-lg text-white mb-1">
                    {item.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--iw-text-secondary)]">
                    <span>{item.type}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Link2 className="w-4 h-4" />
                      {item.source}
                    </span>
                    <span>•</span>
                    <span>Updated {item.updated}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
                aria-label="Download"
              >
                <Download className="w-5 h-5 text-[var(--iw-text-secondary)]" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
