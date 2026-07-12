import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  withWordmark?: boolean;
}

const sizes = { sm: "h-6 w-6", md: "h-8 w-8", lg: "h-11 w-11" };
const textSizes = { sm: "text-sm", md: "text-base", lg: "text-2xl" };

export function BrandMark({ className, size = "md", withWordmark = true }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg
        className={cn(sizes[size], "flex-shrink-0")}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="16" cy="16" r="15" fill="url(#iw-brand-gradient)" />
        <path
          d="M16 7.5c-4.694 0-8.5 3.806-8.5 8.5 0 2.1.762 4.02 2.026 5.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M16 24.5c4.694 0 8.5-3.806 8.5-8.5 0-2.1-.762-4.02-2.026-5.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.6"
        />
        <circle cx="16" cy="16" r="2.6" fill="white" />
        <defs>
          <linearGradient id="iw-brand-gradient" x1="1" y1="1" x2="31" y2="31" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" />
            <stop offset="1" stopColor="#4338CA" />
          </linearGradient>
        </defs>
      </svg>
      {withWordmark && (
        <span className={cn("font-semibold tracking-tight text-foreground", textSizes[size])}>
          Integrate<span className="text-primary">Wise</span>
        </span>
      )}
    </div>
  );
}
