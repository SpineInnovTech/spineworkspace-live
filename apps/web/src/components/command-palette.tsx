import { useState, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  Plug,
  Building2,
  Globe,
  Megaphone,
  DollarSign,
  FileText,
  Users,
  GitBranch,
  Settings,
  Sparkles,
  ArrowRight,
  CornerDownLeft,
  Shield,
  UserCog,
  Landmark,
  Home,
  CheckSquare,
  BarChart3,
  Target,
  Phone,
  Mail,
  FileEdit,
  Image,
  Palette,
  PieChart,
  FormInput,
  Share2,
  Bot,
  CreditCard,
  User,
  Activity,
  RefreshCw,
  MessageSquare,
  Calendar,
  Brain,
  FileSignature,
} from "lucide-react";
import type { L1Module } from "./spine/types";
import { useSpine } from "./spine/spine-client";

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
  const spine = useSpine();

  const isBusinessUser = (spine.role || "").toLowerCase().includes("business");
  // Analytics (tenant/org-level) is admin-only; Profile keeps user-scoped stats
  const isAdminRole =
    (spine.role || "").toLowerCase().includes("admin") ||
    (spine.role || "").toLowerCase() === "owner" ||
    (spine.role || "").toLowerCase() === "super_admin";

  const nav = (module: L1Module) => {
    onNavigate(module);
    onClose();
  };

  const deepDive = (domain: string) => {
    onDeepDive?.(domain);
    onClose();
  };

  const commands: CommandItem[] = [
    // Quick Actions
    {
      id: "new-account",
      label: "Create Account",
      description: "Add a new customer account",
      icon: Plus,
      category: "Quick Actions",
      action: () => nav("Accounts"),
    },
    {
      id: "new-integration",
      label: "Add Integration",
      description: "Connect a new tool",
      icon: Plug,
      category: "Quick Actions",
      action: () => nav("Integrations"),
    },
    {
      id: "new-deal",
      label: "Create Deal",
      description: "Add a new sales deal",
      icon: DollarSign,
      category: "Quick Actions",
      action: () => nav("Deals"),
    },
    {
      id: "new-task",
      label: "Create Task",
      description: "Add a new task",
      icon: Plus,
      category: "Quick Actions",
      action: () => nav("Tasks"),
    },
    {
      id: "view-intelligence",
      label: "Open Intelligence",
      description: "View AI insights",
      icon: Sparkles,
      category: "Quick Actions",
      action: () => onClose(),
    },

    // Deep Dive Domains (all 12 for business users)
    {
      id: "dd-personal",
      label: "Deep Dive: Personal",
      description: "Individual productivity hub",
      icon: User,
      category: "Deep Dives",
      action: () => deepDive("personal"),
    },
    ...(isBusinessUser
      ? [
          {
            id: "dd-iw",
            label: "Deep Dive: IW Console",
            description: "Full platform console",
            icon: Globe,
            category: "Deep Dives",
            action: () => deepDive("integratewise-apac"),
          },
          {
            id: "dd-cs",
            label: "Deep Dive: Account Success",
            description: "Full CS workspace with 17 entity views",
            icon: Building2,
            category: "Deep Dives",
            action: () => deepDive("account-success"),
          },
          {
            id: "dd-revops",
            label: "Deep Dive: RevOps",
            description: "Revenue intelligence workspace",
            icon: BarChart3,
            category: "Deep Dives",
            action: () => deepDive("revops"),
          },
          {
            id: "dd-salesops",
            label: "Deep Dive: SalesOps",
            description: "Sales execution hub",
            icon: Target,
            category: "Deep Dives",
            action: () => deepDive("salesops"),
          },
          {
            id: "dd-marketing",
            label: "Deep Dive: Marketing",
            description: "Campaigns, attribution, email studio",
            icon: Megaphone,
            category: "Deep Dives",
            action: () => deepDive("marketing"),
          },
          {
            id: "dd-support",
            label: "Deep Dive: Support",
            description: "Ticket management & knowledge base",
            icon: MessageSquare,
            category: "Deep Dives",
            action: () => deepDive("support"),
          },
          {
            id: "dd-finance",
            label: "Deep Dive: Finance",
            description: "Finance ops & revenue analytics",
            icon: DollarSign,
            category: "Deep Dives",
            action: () => deepDive("finance"),
          },
          {
            id: "dd-legal",
            label: "Deep Dive: Legal",
            description: "Contracts & compliance",
            icon: FileText,
            category: "Deep Dives",
            action: () => deepDive("legal"),
          },
          {
            id: "dd-hr",
            label: "Deep Dive: People & Culture",
            description: "Team & hiring",
            icon: Users,
            category: "Deep Dives",
            action: () => deepDive("hr"),
          },
          {
            id: "dd-tech",
            label: "Deep Dive: Engineering",
            description: "Projects, tasks, docs",
            icon: GitBranch,
            category: "Deep Dives",
            action: () => deepDive("tech"),
          },
          {
            id: "dd-custom",
            label: "Deep Dive: Custom",
            description: "Dynamic hanging-garden workspace",
            icon: Settings,
            category: "Deep Dives",
            action: () => deepDive("custom-dynamic"),
          },
        ]
      : []),

    // Core Modules
    {
      id: "home",
      label: "Home Dashboard",
      icon: Home,
      category: "Core Modules",
      action: () => nav("Home"),
    },
    {
      id: "accounts",
      label: "Accounts",
      description: "Customer & revenue accounts",
      icon: Building2,
      category: "Core Modules",
      action: () => nav("Accounts"),
    },
    {
      id: "contacts",
      label: "Contacts",
      description: "People & stakeholders",
      icon: Users,
      category: "Core Modules",
      action: () => nav("Contacts"),
    },
    {
      id: "tasks",
      label: "Tasks",
      description: "Task management",
      icon: CheckSquare,
      category: "Core Modules",
      action: () => nav("Tasks"),
    },
    {
      id: "calendar",
      label: "Calendar",
      description: "Schedule & events",
      icon: Calendar,
      category: "Core Modules",
      action: () => nav("Calendar"),
    },
    {
      id: "docs",
      label: "Documents",
      description: "Files & knowledge base",
      icon: FileText,
      category: "Core Modules",
      action: () => nav("Docs"),
    },
    {
      id: "meetings",
      label: "Meetings",
      description: "Meeting management",
      icon: MessageSquare,
      category: "Core Modules",
      action: () => nav("Meetings"),
    },
    {
      id: "projects",
      label: "Projects",
      description: "Project management",
      icon: GitBranch,
      category: "Core Modules",
      action: () => nav("Projects"),
    },
    {
      id: "team",
      label: "Team",
      description: "Team members & roles",
      icon: Users,
      category: "Core Modules",
      action: () => nav("Team"),
    },
    {
      id: "analytics",
      label: "Analytics",
      description: "Business intelligence",
      icon: BarChart3,
      category: "Core Modules",
      action: () => nav("Analytics"),
    },
    {
      id: "workflows",
      label: "Workflows & Automation",
      icon: RefreshCw,
      category: "Core Modules",
      action: () => nav("Workflows"),
    },

    // Sales
    {
      id: "pipeline",
      label: "Sales Pipeline",
      description: "Deal pipeline view",
      icon: DollarSign,
      category: "Sales",
      action: () => nav("Pipeline"),
    },
    {
      id: "deals",
      label: "Deals",
      description: "Active deals",
      icon: Landmark,
      category: "Sales",
      action: () => nav("Deals"),
    },
    {
      id: "forecasting",
      label: "Forecasting",
      description: "Revenue forecasting",
      icon: Activity,
      category: "Sales",
      action: () => nav("Forecasting"),
    },
    {
      id: "activities",
      label: "Activities",
      description: "Calls, emails, meetings",
      icon: Phone,
      category: "Sales",
      action: () => nav("Activities"),
    },
    {
      id: "quotes",
      label: "Quotes",
      description: "Proposals & quotes",
      icon: FileSignature,
      category: "Sales",
      action: () => nav("Quotes"),
    },

    // Marketing
    {
      id: "campaigns",
      label: "Campaigns",
      description: "Marketing campaigns",
      icon: Target,
      category: "Marketing",
      action: () => nav("Campaigns"),
    },
    {
      id: "email-studio",
      label: "Email Studio",
      description: "Email marketing",
      icon: Mail,
      category: "Marketing",
      action: () => nav("Email Studio"),
    },
    {
      id: "social",
      label: "Social Media",
      description: "Social media management",
      icon: Share2,
      category: "Marketing",
      action: () => nav("Social"),
    },
    {
      id: "attribution",
      label: "Attribution",
      description: "Multi-touch attribution",
      icon: PieChart,
      category: "Marketing",
      action: () => nav("Attribution"),
    },
    {
      id: "forms",
      label: "Forms",
      description: "Lead gen forms",
      icon: FormInput,
      category: "Marketing",
      action: () => nav("Forms"),
    },

    // Website / CMS
    {
      id: "website",
      label: "Website Dashboard",
      description: "Website analytics",
      icon: Globe,
      category: "Website & CMS",
      action: () => nav("Website"),
    },
    {
      id: "blog",
      label: "Blog",
      description: "Blog content management",
      icon: FileEdit,
      category: "Website & CMS",
      action: () => nav("Blog"),
    },
    {
      id: "seo",
      label: "SEO",
      description: "Search optimization",
      icon: Search,
      category: "Website & CMS",
      action: () => nav("SEO"),
    },
    {
      id: "pages",
      label: "Pages",
      description: "Website pages",
      icon: Globe,
      category: "Website & CMS",
      action: () => nav("Pages"),
    },
    {
      id: "media",
      label: "Media Library",
      description: "Images & files",
      icon: Image,
      category: "Website & CMS",
      action: () => nav("Media Library"),
    },
    {
      id: "theme",
      label: "Theme",
      description: "Design system & theme",
      icon: Palette,
      category: "Website & CMS",
      action: () => nav("Theme"),
    },

    // Admin & Governance
    {
      id: "user-mgmt",
      label: "User Management",
      description: "Manage team members",
      icon: UserCog,
      category: "Admin & Governance",
      action: () => nav("Admin"),
    },
    {
      id: "rbac",
      label: "Roles & Permissions",
      description: "RBAC matrix and role templates",
      icon: Shield,
      category: "Admin & Governance",
      action: () => nav("RBAC"),
    },
    {
      id: "approvals",
      label: "Approval Workflows",
      description: "Governance & approvals",
      icon: Shield,
      category: "Admin & Governance",
      action: () => nav("Approvals"),
    },

    // System
    {
      id: "integrations",
      label: "Integration Hub",
      description: "Connected tools",
      icon: Plug,
      category: "System",
      action: () => nav("Integrations"),
    },
    {
      id: "ai-chat",
      label: "AI Chat",
      description: "AI assistant",
      icon: Bot,
      category: "System",
      action: () => nav("AI Chat"),
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      category: "System",
      action: () => nav("Settings"),
    },
    {
      id: "subscriptions",
      label: "Subscriptions",
      description: "Billing & plans",
      icon: CreditCard,
      category: "System",
      action: () => nav("Subscriptions"),
    },
    {
      id: "profile",
      label: "Profile",
      description: "Your profile",
      icon: User,
      category: "System",
      action: () => nav("Profile"),
    },

    // Accounts (Quick access)
    {
      id: "acc-techserve",
      label: "TechServe India Pvt Ltd",
      description: "Enterprise · APAC - India",
      icon: Building2,
      category: "Accounts",
      action: () => nav("Accounts"),
    },
    {
      id: "acc-cloudbridge",
      label: "CloudBridge APAC",
      description: "Enterprise · Singapore",
      icon: Building2,
      category: "Accounts",
      action: () => nav("Accounts"),
    },
    {
      id: "acc-financeflow",
      label: "FinanceFlow Solutions",
      description: "Mid-Market · India",
      icon: Building2,
      category: "Accounts",
      action: () => nav("Accounts"),
    },

    // Contacts (Quick access)
    {
      id: "ct-ravi",
      label: "Ravi Sharma",
      description: "CTO, TechServe India",
      icon: Users,
      category: "Contacts",
      action: () => nav("Contacts"),
    },
    {
      id: "ct-mei",
      label: "Mei Lin Chen",
      description: "VP Ops, CloudBridge APAC",
      icon: Users,
      category: "Contacts",
      action: () => nav("Contacts"),
    },

    // Documents (Quick access)
    {
      id: "doc-playbook",
      label: "APAC RevOps Playbook 2026",
      description: "Guide · Google Drive",
      icon: FileText,
      category: "Documents",
      action: () => nav("Docs"),
    },
    {
      id: "doc-sow",
      label: "TechServe SOW v3.2",
      description: "Contract · Google Drive",
      icon: FileText,
      category: "Documents",
      action: () => nav("Docs"),
    },
  ].filter((c) => c.id !== "analytics" || isAdminRole);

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
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, flatFiltered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (flatFiltered[selectedIndex]) {
          flatFiltered[selectedIndex].action();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, flatFiltered, onClose]);

  if (!isOpen) return null;

  let currentIndex = 0;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />

      {/* Palette */}
      <div className="fixed top-[15%] left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[560px] bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
        {/* Search Input */}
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
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground border border-border">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto py-2">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div
                className="px-4 py-1.5 text-[10px] text-muted-foreground uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                {category}
              </div>
              {items.map((item) => {
                const itemIndex = currentIndex++;
                const Icon = item.icon;
                const isSelected = itemIndex === selectedIndex;

                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${
                      isSelected ? "bg-primary/10 text-primary" : "hover:bg-secondary"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm">{highlightMatch(item.label, query)}</div>
                      {item.description && (
                        <div className="text-[11px] text-muted-foreground truncate">
                          {item.description}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <CornerDownLeft className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {flatFiltered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No results found for "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-secondary border border-border">↑↓</kbd> Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-secondary border border-border">↵</kbd> Select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-secondary border border-border">Esc</kbd> Close
          </span>
        </div>
      </div>
    </>
  );
}

function highlightMatch(text: string, query: string) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: "var(--iw-blue)", fontWeight: 600 }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </>
  );
}
