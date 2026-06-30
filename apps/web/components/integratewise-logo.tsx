interface IntegrateWiseLogoProps {
  /** "icon" renders only the logomark; "horizontal" adds the wordmark to the right */
  variant?: "icon" | "horizontal"
  className?: string
}

/**
 * IntegrateWise logo — canonical wavy-path mark with 4 nodes.
 * Inherits color via `currentColor` so Tailwind text-color utilities work as expected.
 * Use variant="horizontal" to include the wordmark alongside the mark.
 */
export function IntegrateWiseLogo({
  variant = "icon",
  className = "h-8 w-8",
}: IntegrateWiseLogoProps) {
  if (variant === "horizontal") {
    return (
      <svg
        viewBox="0 0 280 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="IntegrateWise"
        className={className}
      >
        {/* Logomark scaled to 40 height, 72 wide */}
        <g transform="translate(0, 4)">
          <path
            d="M4 16 C 12 16, 12 4, 20 4 C 28 4, 28 28, 36 28 C 44 28, 44 16, 52 16"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4"  cy="16" r="4" fill="currentColor" />
          <circle cx="20" cy="4"  r="4" fill="currentColor" />
          <circle cx="36" cy="28" r="4" fill="currentColor" />
          <circle cx="52" cy="16" r="4" fill="currentColor" />
        </g>
        {/* Wordmark */}
        <text
          x="64"
          y="27"
          fontFamily="'Inter', system-ui, sans-serif"
          fontWeight="700"
          fontSize="20"
          fill="currentColor"
          letterSpacing="-0.5"
        >
          IntegrateWise
        </text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 56 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="IntegrateWise"
      className={className}
    >
      {/* Wavy path connecting 4 nodes */}
      <path
        d="M4 16 C 12 16, 12 4, 20 4 C 28 4, 28 28, 36 28 C 44 28, 44 16, 52 16"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="4"  cy="16" r="4" fill="currentColor" />
      <circle cx="20" cy="4"  r="4" fill="currentColor" />
      <circle cx="36" cy="28" r="4" fill="currentColor" />
      <circle cx="52" cy="16" r="4" fill="currentColor" />
    </svg>
  )
}
