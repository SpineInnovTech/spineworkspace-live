import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type MarketingCtaVariant = "primary" | "secondary";

export function marketingCtaClassName(
  variant: MarketingCtaVariant = "primary",
  className?: string
) {
  return cn(
    buttonVariants({
      variant: variant === "primary" ? "default" : "outline",
      size: "lg",
    }),
    "min-h-11 gap-2 px-5 text-[0.88rem] font-semibold shadow-none",
    variant === "secondary" &&
      "border-[color-mix(in_srgb,var(--ws-border-strong)_100%,transparent)] bg-[color-mix(in_srgb,var(--ws-panel)_82%,transparent)] hover:bg-[var(--ws-panel)]",
    className
  );
}

type MarketingCtaLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: MarketingCtaVariant;
  showArrow?: boolean;
  children: ReactNode;
};

export function MarketingCtaLink({
  variant = "primary",
  showArrow = variant === "primary",
  className,
  children,
  ...props
}: MarketingCtaLinkProps) {
  return (
    <Link className={marketingCtaClassName(variant, className)} {...props}>
      {children}
      {showArrow ? <ArrowRight size={16} aria-hidden="true" /> : null}
    </Link>
  );
}
