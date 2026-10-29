"use client";

import { useCallback } from "react";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { clearSession } from "@/lib/spineworkspace/auth";

const AUTH_ORIGIN =
  process.env.NEXT_PUBLIC_AUTH_ORIGIN ?? "https://auth.spineworkspace.com";

export function PlatformSignOutMenuItem({ mockSignOut }: { mockSignOut: () => void }) {
  const onClick = useCallback(async () => {
    clearSession();
    mockSignOut();
    try {
      await fetch("/api/auth/neon/sign-out", { method: "POST", credentials: "same-origin" });
    } catch {
      // iw_session already cleared
    }
    window.location.href = `${AUTH_ORIGIN.replace(/\/$/, "")}/login`;
  }, [mockSignOut]);

  return (
    <DropdownMenuItem onClick={() => void onClick()}>
      <LogOut className="mr-2 h-4 w-4" />
      Sign out
    </DropdownMenuItem>
  );
}
