"use client";

import { User } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * The Clerk-backed `UserButton` this component used to render conditionally
 * retired with ADR-2026-11-03-01 (Neon Auth is the product login
 * authority). This renders the fallback avatar until a Neon-Auth-backed
 * account menu replaces it. Unreferenced by any route today —
 * `components/auth/platform-sign-out-menu-item.tsx` is the live account
 * menu entry.
 */
export function UserMenu() {
  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" aria-label="User menu">
      <User className="h-4 w-4 text-muted-foreground" />
    </Button>
  );
}
