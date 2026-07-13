/**
 * Global Nav Bar — §5.1 Spec Compliance
 *
 * Main navigation contains exactly 7 primary items:
 * 1. Home, 2. My Work, 3. Contexts, 4. Meetings, 5. Knowledge, 6. Approvals, 7. Timeline
 *
 * Secondary items: Connections, Contextual Guidance, Settings, Help, Administration
 */

import { useState } from "react";
import {
  Home,
  Briefcase,
  LayoutGrid,
  Calendar,
  BookOpen,
  Shield,
  Clock,
  Plug,
  Sparkles,
  Settings,
  HelpCircle,
  Users,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { openTwinWorkbench } from "@/lib/twin-handoff";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
  /** Keyboard shortcut hint */
  shortcut?: string;
}

export interface SecondaryNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  contextual?: boolean;
}

export interface GlobalNavBarProps {
  activePath: string;
  onNavigate: (path: string) => void;
  notificationCounts?: Record<string, number>;
  className?: string;
}

// ─── Navigation Items ────────────────────────────────────────────────────────

const PRIMARY_NAV: NavItem[] = [
  { id: "home", label: "Home", icon: <Home className="w-4 h-4" />, path: "/app/work/dashboard" },
  {
    id: "my-work",
    label: "My Work",
    icon: <Briefcase className="w-4 h-4" />,
    path: "/app/work/tasks",
    shortcut: "⌘1",
  },
  {
    id: "contexts",
    label: "Contexts",
    icon: <LayoutGrid className="w-4 h-4" />,
    path: "/app/work/accounts",
    shortcut: "⌘2",
  },
  {
    id: "meetings",
    label: "Meetings",
    icon: <Calendar className="w-4 h-4" />,
    path: "/app/work/meetings",
    shortcut: "⌘3",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    icon: <BookOpen className="w-4 h-4" />,
    path: "/app/work/knowledge",
    shortcut: "⌘4",
  },
  {
    id: "approvals",
    label: "Approvals",
    icon: <Shield className="w-4 h-4" />,
    path: "/app/work/compliance",
    shortcut: "⌘5",
  },
  {
    id: "timeline",
    label: "Timeline",
    icon: <Clock className="w-4 h-4" />,
    path: "/app/work/timeline",
    shortcut: "⌘6",
  },
];

const SECONDARY_NAV: SecondaryNavItem[] = [
  {
    id: "connections",
    label: "Connections",
    icon: <Plug className="w-4 h-4" />,
    path: "/app/work/integrations",
  },
  {
    id: "contextual-guidance",
    label: "Contextual guidance",
    icon: <Sparkles className="w-4 h-4" />,
    contextual: true,
  },
  {
    id: "settings",
    label: "Settings",
    icon: <Settings className="w-4 h-4" />,
    path: "/app/work/settings",
  },
  { id: "help", label: "Help", icon: <HelpCircle className="w-4 h-4" />, path: "/app/help" },
  {
    id: "admin",
    label: "Administration",
    icon: <Users className="w-4 h-4" />,
    path: "/admin/home",
  },
];

// ─── Desktop Nav Button ──────────────────────────────────────────────────────

function DesktopNavButton({
  item,
  isActive,
  onClick,
  badgeCount,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  badgeCount?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        isActive
          ? "bg-[var(--iw-forest)]/10 text-[var(--iw-forest)]"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      {item.icon}
      <span className="hidden lg:inline">{item.label}</span>
      {badgeCount !== undefined && badgeCount > 0 && (
        <Badge variant="destructive" className="h-4 min-w-4 px-1 text-[10px] ml-1">
          {badgeCount > 99 ? "99+" : badgeCount}
        </Badge>
      )}
    </button>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function GlobalNavBar({
  activePath,
  onNavigate,
  notificationCounts = {},
  className,
}: GlobalNavBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSecondaryItem = (item: SecondaryNavItem) => {
    if (item.contextual) {
      openTwinWorkbench({ mode: "assist", source: "sidebar" });
      return;
    }
    if (item.path) onNavigate(item.path);
  };

  const isActive = (path: string) => {
    const normalizedPath = path.replace(/\/$/, "");
    const normalizedActive = activePath.replace(/\/$/, "");
    return normalizedActive === normalizedPath || normalizedActive.startsWith(normalizedPath + "/");
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className={cn(
          "hidden md:flex items-center gap-1 px-4 py-2 border-b border-border bg-white",
          className
        )}
      >
        {/* Primary Items */}
        <div className="flex items-center gap-0.5">
          {PRIMARY_NAV.map((item) => (
            <DesktopNavButton
              key={item.id}
              item={item}
              isActive={isActive(item.path)}
              onClick={() => onNavigate(item.path)}
              badgeCount={notificationCounts[item.id]}
            />
          ))}
        </div>

        {/* Separator */}
        <div className="w-px h-6 bg-border mx-2" />

        {/* Secondary Items Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground">
              <Menu className="w-4 h-4 mr-1" />
              <span className="hidden lg:inline">More</span>
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {SECONDARY_NAV.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={() => handleSecondaryItem(item)}
                className="flex items-center gap-2 cursor-pointer"
              >
                {item.icon}
                <span>{item.label}</span>
                {notificationCounts[item.id] !== undefined && notificationCounts[item.id]! > 0 && (
                  <Badge variant="destructive" className="h-4 min-w-4 px-1 text-[10px] ml-auto">
                    {notificationCounts[item.id]}
                  </Badge>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        {/* Mobile Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-white">
          <span className="text-sm font-semibold">IntegrateWise</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="absolute top-[53px] left-0 right-0 z-50 bg-white border-b border-border shadow-lg">
            <div className="p-2 space-y-1">
              {PRIMARY_NAV.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.path);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive(item.path)
                      ? "bg-[var(--iw-forest)]/10 text-[var(--iw-forest)]"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {notificationCounts[item.id] !== undefined &&
                    notificationCounts[item.id]! > 0 && (
                      <Badge variant="destructive" className="h-4 min-w-4 px-1 text-[10px] ml-auto">
                        {notificationCounts[item.id]}
                      </Badge>
                    )}
                </button>
              ))}
              <div className="h-px bg-border my-1" />
              {SECONDARY_NAV.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    handleSecondaryItem(item);
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border">
        <div className="flex items-center justify-around py-2">
          {PRIMARY_NAV.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.path)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors min-w-0",
                isActive(item.path) ? "text-[var(--iw-forest)]" : "text-muted-foreground"
              )}
            >
              <div className="relative">
                {item.icon}
                {notificationCounts[item.id] !== undefined && notificationCounts[item.id]! > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
                )}
              </div>
              <span className="text-[10px] truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
