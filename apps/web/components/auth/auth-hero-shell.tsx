"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EntryShell, type EntryStep } from "@/components/entry/entry-shell";

export const productHomeHref = process.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW === "1" ? "/" : "https://spineworkspace.com/";

/** Account creation, sign-in and recovery inside the workspace entry frame. */
export function AuthHeroShell({
  caption,
  children,
  variant = "signup",
  step = "account",
  crumb,
}: {
  caption?: string;
  children: ReactNode;
  variant?: "signup" | "login";
  step?: EntryStep;
  crumb?: string;
}) {
  return (
    <EntryShell
      step={step}
      crumb={crumb ?? (variant === "login" ? "Sign in" : "Create account")}
      homeHref={productHomeHref}
      actions={
        <Button asChild variant="ghost" size="sm" className="min-h-10 text-muted-foreground">
          <a href={productHomeHref}>
            Back to home
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </Button>
      }
      footer={
        <>
          <span className="py-3">
            {variant === "login"
              ? "Your workspace, ready when you are."
              : "Your tools. Your context. Your choice."}
          </span>
          <a href="https://spineworkspace.com/contact" className="inline-flex min-h-11 items-center hover:text-foreground">
            Get help
          </a>
          <a href="https://spineworkspace.com/security" className="inline-flex min-h-11 items-center hover:text-foreground">
            Security
          </a>
        </>
      }
    >
      <Card
        data-auth-card
        className="auth-entry-surface w-full min-w-0 max-w-[440px] gap-0 rounded-lg border-topbar-border p-6 shadow-sm sm:p-8"
      >
        {caption && <p className="mb-3 text-[13px] font-medium text-primary">{caption}</p>}
        {children}
      </Card>
    </EntryShell>
  );
}
