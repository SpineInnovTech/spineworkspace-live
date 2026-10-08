"use client";

import { useCallback } from "react";
import { useDescope } from "@descope/nextjs-sdk/client";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { clearSession } from "@/lib/spineworkspace/auth";

const AUTH_ORIGIN =
  process.env.NEXT_PUBLIC_AUTH_ORIGIN ?? "https://auth.spineworkspace.com";

export function PlatformSignOutMenuItem({ mockSignOut }: { mockSignOut: () => void }) {
  const sdk = useDescope();

  const onClick = useCallback(async () => {
    clearSession();
    mockSignOut();
    try {
      await sdk.logout();
    } catch {
      // iw_session already cleared
    }
    window.location.href = `${AUTH_ORIGIN.replace(/\/$/, "")}/login`;
  }, [mockSignOut, sdk]);

  return (
    <DropdownMenuItem onClick={() => void onClick()}>
      <LogOut className="mr-2 h-4 w-4" />
      Sign out
    </DropdownMenuItem>
  );
}
