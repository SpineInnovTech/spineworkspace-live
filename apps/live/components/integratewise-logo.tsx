import { cn } from "@/lib/utils"

interface IntegrateWiseLogoProps {
  className?: string
  size?: "sm" | "md" | "lg"
  showText?: boolean
}

export function IntegrateWiseLogo({ className, size = "md", showText = true }: IntegrateWiseLogoProps) {
  const sizes = { sm: "h-6 w-6", md: "h-8 w-8", lg: "h-10 w-10" }
  const textSizes = { sm: "text-sm", md: "text-base", lg: "text-xl" }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* IW mark — two overlapping diamonds */}
      <svg
        className={cn(sizes[size], "flex-shrink-0")}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="4" y="10" width="12" height="12" rx="2" transform="rotate(-45 10 16)" fill="#16a34a" />
        <rect x="14" y="10" width="12" height="12" rx="2" transform="rotate(-45 20 16)" fill="#22c55e" opacity="0.8" />
      </svg>
      {showText && (
        <span className={cn("font-semibold tracking-tight text-[--color-foreground]", textSizes[size])}>
          Integrate<span className="text-[--color-brand-light]">Wise</span>
        </span>
      )}
    </div>
  )
}
