import { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  HelpCircle,
  User,
  ChevronDown,
  Menu,
  Sun,
  Moon,
  Bot,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

interface TopbarProps {
  discovery: WorkspaceDiscoveryProjection | null;
  onMenuClick: () => void;
  onTwinClick: () => void;
  navigationOpen: boolean;
  twinOpen: boolean;
  scrolled: boolean;
}

export function Topbar({
  discovery,
  onMenuClick,
  onTwinClick,
  navigationOpen,
  twinOpen,
  scrolled,
}: TopbarProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 md:left-72 z-30 h-14 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 transition-shadow duration-200 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="flex h-full items-center gap-3 px-4 md:px-6">
        {/* Mobile menu button */}
        <button
          id="platform-navigation-toggle"
          onClick={onMenuClick}
          className="md:hidden flex size-9 shrink-0 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100"
          aria-label="Open navigation"
          aria-controls="platform-navigation"
          aria-expanded={navigationOpen}
        >
          <Menu className="size-5" />
        </button>

        {/* Command palette */}
        <div className="relative min-w-0 flex-1 max-w-xl">
          <button
            onClick={() => setCommandOpen(true)}
            className="flex w-full items-center gap-2 rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-500 placeholder:text-neutral-400 hover:bg-neutral-200 transition-colors"
            aria-label="Command palette (⌘K)"
          >
            <Search className="size-4 shrink-0" />
            <span className="truncate">Search commands, entities, work…</span>
            <kbd className="hidden px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-200 border border-neutral-300 md:inline-flex">
              ⌘K
            </kbd>
          </button>
          {commandOpen && (
            <div
              className="fixed inset-0 z-50 flex items-start justify-center pt-20"
              onClick={() => setCommandOpen(false)}
            >
              <div
                className="w-full max-w-xl rounded-lg border border-neutral-300 bg-white p-4 shadow-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4">
                  <label htmlFor="command-search" className="sr-only">
                    Command search
                  </label>
                  <input
                    id="command-search"
                    type="text"
                    autoFocus
                    placeholder="Type a command or search…"
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
                  />
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {[
                    { label: "Go to Home", shortcut: "G H", action: "/platform" },
                    { label: "Open Inbox", shortcut: "G I", action: "/platform/inbox" },
                    { label: "View Approvals", shortcut: "G A", action: "/platform/governance" },
                    {
                      label: "Integration Manager",
                      shortcut: "G M",
                      action: "/platform/integration-manager",
                    },
                    {
                      label: "Connected Ecosystem",
                      shortcut: "G C",
                      action: "/platform/connector-marketplace",
                    },
                    {
                      label: "Capability Manager",
                      shortcut: "G P",
                      action: "/platform/capability-manager",
                    },
                    { label: "Pipelines", shortcut: "G L", action: "/platform/pipelines" },
                    { label: "Knowledge", shortcut: "G K", action: "/platform/knowledge" },
                    { label: "Automation", shortcut: "G U", action: "/platform/automation" },
                    { label: "Observability", shortcut: "G O", action: "/platform/observability" },
                  ].map((cmd) => (
                    <button
                      key={cmd.label}
                      onClick={() => {
                        setCommandOpen(false);
                        window.location.href = cmd.action;
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 rounded-md text-sm hover:bg-neutral-100 transition-colors"
                    >
                      <span>{cmd.label}</span>
                      <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-100 border border-neutral-200">
                        {cmd.shortcut}
                      </kbd>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            className="flex size-9 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="size-4.5" /> : <Sun className="size-4.5" />}
          </button>

          {/* Notifications */}
          <button
            className="relative flex size-9 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="size-4.5" />
          </button>

          {/* Twin toggle */}
          <button
            onClick={onTwinClick}
            className="hidden md:flex size-9 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-forest-600 transition-colors"
            aria-label="Open Twin panel"
            aria-expanded={twinOpen}
            aria-controls="platform-twin"
          >
            <Bot className="size-4.5" />
          </button>

          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex size-9 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors"
              aria-label="User menu"
              aria-expanded={userMenuOpen}
            >
              <User className="size-4.5" />
              <ChevronDown className="size-3.5 ml-1" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-56 rounded-md border border-neutral-300 bg-white py-1.5 shadow-lg animate-in fade-in-0 zoom-in-95">
                <div className="px-3 py-2 border-b border-neutral-200">
                  <p className="text-sm font-medium text-neutral-900">
                    {discovery?.userId || "Operator"}
                  </p>
                  <p className="text-xs text-neutral-500">{discovery?.role || "Operator"}</p>
                </div>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100">
                  <LayoutDashboard className="size-4" />
                  Workbench
                </button>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100">
                  <Bot className="size-4" />
                  Ask Twin
                </button>
                <hr className="my-1.5 border-neutral-200" />
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-neutral-100">
                  <HelpCircle className="size-4" />
                  Help & Feedback
                </button>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-neutral-100">
                  <User className="size-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
