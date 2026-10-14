"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ChevronsUpDown, CircleHelp, LayoutDashboard, LogOut, Monitor, Moon, Palette, RefreshCw, SlidersHorizontal, Sun } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthenticatedUser, userInitials } from "@/lib/hooks/use-authenticated-user";
import { endSession } from "@/lib/spineworkspace/auth";
import { navigateToSignIn } from "@/lib/auth/navigate-to-sign-in";
import { useDescopeSessionLogout } from "@/components/providers/descope-auth-provider";
import { cn } from "@/lib/utils";

export const APPEARANCE_OPTIONS = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

export function AccountMenu({ variant = "sidebar", compact = false }: {
  variant?: "sidebar" | "avatar";
  compact?: boolean;
}) {
  const { user, status, clearIdentity, refreshIdentity } = useAuthenticatedUser();
  const { theme = "system", setTheme } = useTheme();
  const logoutIdentitySession = useDescopeSessionLogout();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actorLabel = user?.name?.trim() || user?.email || (
    status === "loading" ? "Loading identity…" : status === "unavailable" ? "Identity unavailable" : "Signed-out session"
  );
  const avatarOnly = compact || variant === "avatar";

  async function logOut() {
    if (loggingOut) return;
    setError(null);
    setLoggingOut(true);
    try {
      await endSession();
      await logoutIdentitySession();
      clearIdentity();
      setOpen(false);
      navigateToSignIn();
    } catch {
      setError("Couldn't log out. Try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={(nextOpen) => { if (!loggingOut) setOpen(nextOpen); }}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu — ${actorLabel}`}
          title={avatarOnly ? actorLabel : undefined}
          className={cn(
            "flex items-center rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            avatarOnly ? "size-8 justify-center rounded-full" : "w-full gap-3 px-2 py-3 hover:bg-sidebar-accent/40",
            compact && "mx-auto",
          )}
        >
          <span aria-hidden="true" className={cn(
            "flex shrink-0 items-center justify-center rounded-full text-xs font-semibold",
            avatarOnly ? "size-8" : "size-9",
            variant === "avatar" ? "bg-[var(--iw-navy,#0A2540)] text-white" : "bg-sidebar-accent text-sidebar-accent-foreground",
          )}>
            {status === "loading" ? "…" : userInitials(user, "·")}
          </span>
          {!avatarOnly ? <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-sidebar-accent-foreground">{actorLabel}</span>
              <span className="block truncate text-[11px] text-sidebar-foreground/70">{user?.email ?? (status === "loading" ? "Checking your session" : "Account")}</span>
            </span>
            <ChevronsUpDown aria-hidden="true" className="size-3.5 shrink-0 text-sidebar-foreground/50" />
          </> : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={variant === "avatar" ? "bottom" : compact ? "right" : "top"} align={variant === "avatar" ? "end" : "start"} sideOffset={8} className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-sm font-semibold">{actorLabel}</span>
          {user?.email ? <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span> : null}
        </DropdownMenuLabel>
        {status === "unavailable" ? <DropdownMenuItem onSelect={() => void refreshIdentity()}>
          <RefreshCw aria-hidden="true" className="size-4" /> Retry identity
        </DropdownMenuItem> : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/workspace/home"><LayoutDashboard aria-hidden="true" className="size-4" />Dashboard</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/workspace/settings"><SlidersHorizontal aria-hidden="true" className="size-4" />My Settings</Link></DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger><Palette aria-hidden="true" className="size-4" />Appearance</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              {APPEARANCE_OPTIONS.map(({ value, label, icon: Icon }) => (
                <DropdownMenuRadioItem key={value} value={value}><Icon aria-hidden="true" className="size-4" />{label}</DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem asChild><a href="https://docs.spineworkspace.com" target="_blank" rel="noreferrer"><CircleHelp aria-hidden="true" className="size-4" />Help</a></DropdownMenuItem>
        <DropdownMenuSeparator />
        {error ? <p role="alert" className="px-2 py-1.5 text-xs text-destructive">{error}</p> : null}
        <DropdownMenuItem variant="destructive" disabled={loggingOut} onSelect={(event) => { event.preventDefault(); void logOut(); }}>
          <LogOut aria-hidden="true" className="size-4" />{loggingOut ? "Logging out…" : "Log Out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
