import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[--color-primary]/20 text-[--color-brand-light] border border-[--color-primary]/30",
        secondary: "bg-[--color-secondary] text-[--color-secondary-foreground]",
        destructive: "bg-[--color-destructive]/20 text-[--color-destructive] border border-[--color-destructive]/30",
        outline: "border border-[--color-border] text-[--color-muted-foreground]",
        success: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
        warning: "bg-amber-500/15 text-amber-400 border border-amber-500/25",
        info: "bg-blue-500/15 text-blue-400 border border-blue-500/25",
        purple: "bg-violet-500/15 text-violet-400 border border-violet-500/25",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
