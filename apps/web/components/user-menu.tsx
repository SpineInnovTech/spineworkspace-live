"use client";

import { User } from "lucide-react";
import { Button } from "@/components/ui/button";

// Conditionally render Clerk's UserButton only when the key is present.
// This prevents a crash when previewing without Clerk configured.
const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

let ClerkUserButton: React.ComponentType<{ afterSignOutUrl?: string; appearance?: object }> | null =
  null;
if (hasClerk) {
  // Dynamic require so the module is only evaluated when Clerk is configured
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    ClerkUserButton = require("@clerk/nextjs").UserButton;
  } catch {
    ClerkUserButton = null;
  }
}

export function UserMenu() {
  if (ClerkUserButton) {
    return (
      <ClerkUserButton
        afterSignOutUrl="/"
        appearance={{
          elements: {
            avatarBox: "w-8 h-8",
          },
        }}
      />
    );
  }

  // Fallback avatar when Clerk is not configured
  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" aria-label="User menu">
      <User className="h-4 w-4 text-muted-foreground" />
    </Button>
  );
}
