"use client";

import { useCallback } from "react";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { clearSession } from "@/lib/spineworkspace/auth";
import { useIdentitySignOut } from "@/components/providers/clerk-auth-provider";

export function PlatformSignOutMenuItem({ mockSignOut }: { mockSignOut: () => void }) {
  const signOut = useIdentitySignOut();

  const onClick = useCallback(async () => {
    clearSession();
    mockSignOut();
    try {
      await signOut();
    } catch {
      // iw_session already cleared
    }
    window.location.href = "/login";
  }, [mockSignOut, signOut]);

  return (
    <DropdownMenuItem onClick={() => void onClick()}>
      <LogOut className="mr-2 h-4 w-4" />
      Sign out
    </DropdownMenuItem>
  );
}
