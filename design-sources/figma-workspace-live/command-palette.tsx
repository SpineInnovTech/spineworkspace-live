/**
 * Figma Workspace-Live: Command palette (⌘K)
 * Source: get_design_context pnwJsfafZHLDCzcCT6OGeY
 */

import { useState, useEffect, useRef } from "react";
import {
  Search, Plus, Plug, Building2, Globe, Megaphone, DollarSign, FileText, Users,
  GitBranch, Settings, Sparkles, ArrowRight, CornerDownLeft, Shield, UserCog, Landmark,
  Home, CheckSquare, BarChart3, Target, Phone, Mail, FileEdit, Image, Palette, PieChart,
  FormInput, Share2, Bot, CreditCard, User, Activity, RefreshCw, MessageSquare, Calendar,
  Brain, FileSignature,
} from "lucide-react";
import type { L1Module } from "./spine-types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
  onDeepDive?: (domain: string) => void;
}

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  action: () => void;
}

export function CommandPalette({ isOpen, onClose, onNavigate, onDeepDive }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const nav = (module: L1Module) => { onNavigate(module); onClose(); };
  const deepDive = (domain: string) => { onDeepDive?.(domain); onClose(); };

  const commands: CommandItem[] = [
    { id: "new-account", label: "Create Account", description: "Add a new customer account", icon: Plus, category: "Quick Actions", action: () => nav("Accounts") },
    { id: "new-integration", label: "Add Integration", description: "Connect a new tool", icon: Plug, category: "Quick Actions", action: () => nav("Integrations") },
    { id: "new-deal", label: "Create Deal", description: "Add a new sales deal", icon: DollarSign, category: "Quick Actions", action: () => nav("Deals") },
    { id: "dd-cs", label: "Deep Dive: Account Success", description: "Full CS workspace with 17 entity views", icon: Building2, category: "Deep Dives", action: () => deepDive("account-success") },
    { id: "dd-personal", label: "Deep Dive: Personal", description: "Individual productivity hub", icon: User, category: "Deep Dives", action: () => deepDive("personal") },
    { id: "dd-revops", label: "Deep Dive: RevOps", description: "Revenue intelligence workspace", icon: BarChart3, category: "Deep Dives", action: () => deepDive("revops") },
    { id: "dd-salesops", label: "Deep Dive: SalesOps", description: "Sales execution hub", icon: Target, category: "Deep Dives", action: () => deepDive("salesops") },
    { id: "home", label: "Home Dashboard", icon: Home, category: "Core Modules", action: () => nav("Home") },
    { id: "accounts", label: "Accounts", description: "Customer & revenue accounts", icon: Building2, category: "Core Modules", action: () => nav("Accounts") },
    { id: "contacts", label: "Contacts", description: "People & stakeholders", icon: Users, category: "Core Modules", action: () => nav("Contacts") },
    { id: "tasks", label: "Tasks", icon: CheckSquare, category: "Core Modules", action: () => nav("Tasks") },
    { id: "calendar", label: "Calendar", icon: Calendar, category: "Core Modules", action: () => nav("Calendar") },
    { id: "docs", label: "Documents", icon: FileText, category: "Core Modules", action: () => nav("Docs") },
    { id: "pipeline", label: "Sales Pipeline", icon: DollarSign, category: "Sales", action: () => nav("Pipeline") },
    { id: "deals", label: "Deals", icon: Landmark, category: "Sales", action: () => nav("Deals") },
    { id: "integrations", label: "Integration Hub", icon: Plug, category: "System", action: () => nav("Integrations") },
    { id: "ai-chat", label: "AI Chat", icon: Bot, category: "System", action: () => nav("AI Chat") },
    { id: "settings", label: "Settings", icon: Settings, category: "System", action: () => nav("Settings") },
    { id: "profile", label: "Profile", icon: User, category: "System", action: () => nav("Profile") },
  ];

  const filtered = query
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.description?.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const flatFiltered = Object.values(grouped).flat();

  useEffect(() => {
    if (isOpen) { setQuery(""); setSelectedIndex(0); setTimeout(() => inputRef.current?.focus(), 100); }
  }, [isOpen]);
  useEffect(() => setSelectedIndex(0), [query]);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex((prev) => Math.min(prev + 1, flatFiltered.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex((prev) => Math.max(prev - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); if (flatFiltered[selectedIndex]) flatFiltered[selectedIndex].action(); }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, flatFiltered, onClose]);

  if (!isOpen) return null;

  let currentIndex = 0;
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
      <div className="fixed top-[15%] left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[560px] bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search across all systems via Spine..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground border border-border">ESC</kbd>
        </div>
        <div className="max-h-[400px] overflow-y-auto py-2">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="px-4 py-1.5 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{category}</div>
              {items.map((item) => {
                const itemIndex = currentIndex++;
                const Icon = item.icon;
                const isSelected = itemIndex === selectedIndex;
                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${isSelected ? "bg-primary/10 text-primary" : "hover:bg-secondary"}`}
                  >
                    <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm">{item.label}</div>
                      {item.description && <div className="text-[11px] text-muted-foreground truncate">{item.description}</div>}
                    </div>
                    {isSelected && <CornerDownLeft className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          ))}
          {flatFiltered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">No results found for "{query}"</div>
          )}
        </div>
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-secondary border border-border">↑↓</kbd> Navigate</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-secondary border border-border">↵</kbd> Select</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-secondary border border-border">Esc</kbd> Close</span>
        </div>
      </div>
    </>
  );
}
