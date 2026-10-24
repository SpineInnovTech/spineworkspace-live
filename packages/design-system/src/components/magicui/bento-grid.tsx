// Adapted from Magic UI (MIT), bento-grid.tsx, blob 7d10625.
// Content and actions stay visible to touch and keyboard users, without hover gates.
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../lib/utils";

export function BentoGrid({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("grid w-full grid-cols-1 gap-5 md:grid-cols-3", className)} {...props} />;
}
