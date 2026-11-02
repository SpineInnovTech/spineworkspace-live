import Link from "next/link";
import { cn } from "@/lib/utils";
import { SpineLogo } from "@/components/brand/spine-logo";

type PlatformBrandLinkProps = {
  className?: string;
  wordmarkClassName?: string;
  href?: string;
};

/** Product surfaces: approved Spine InnovTech mark + SpineWorkspace wordmark. */
export function PlatformBrandLink({
  className,
  wordmarkClassName,
  href = "/",
}: PlatformBrandLinkProps) {
  // Preview root belongs to Marketing, a separate Next application.
  const BrandLink = process.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW === "1" && href === "/" ? "a" : Link;
  return (
    <BrandLink
      href={href}
      className={cn("inline-flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className)}
      aria-label="SpineWorkspace home"
    >
      <SpineLogo className="h-8 w-8 shrink-0 text-[var(--iw-text-primary)] dark:text-foreground" variant="on-light" />
      <span
        className={cn(
          "text-sm font-semibold tracking-tight text-foreground",
          wordmarkClassName
        )}
      >
        SpineWorkspace
      </span>
    </BrandLink>
  );
}
