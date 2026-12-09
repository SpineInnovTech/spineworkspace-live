"use client";

import { useCallback } from "react";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { trackEvent } from "@/lib/analytics";
import { clearSession } from "@/lib/spineworkspace/auth";
import { usePlatformSessionLogout } from "@/components/providers/descope-auth-provider";

export function PlatformSignOutMenuItem({ mockSignOut }: { mockSignOut: () => void }) {
  const logoutIdentitySession = usePlatformSessionLogout();

  const onClick = useCallback(async () => {
    trackEvent("sign_out_completed", {
      surface: "workspace",
      location: "user_menu",
    });
    clearSession();
    mockSignOut();
    try {
      await logoutIdentitySession();
    } catch {
      // iw_session already cleared
    }
    window.location.href = "/login";
  }, [logoutIdentitySession, mockSignOut]);

  return (
    <DropdownMenuItem onClick={() => void onClick()}>
      <LogOut className="mr-2 h-4 w-4" />
      Sign out
    </DropdownMenuItem>
  );
}
