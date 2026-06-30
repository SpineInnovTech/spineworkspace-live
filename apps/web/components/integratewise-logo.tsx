interface IntegrateWiseLogoProps {
  /**
   * "icon"       — logomark only (default)
   * "horizontal" — logomark + "IntegrateWise" wordmark side-by-side
   */
  variant?: "icon" | "horizontal"
  className?: string
}

/**
 * IntegrateWise logomark — accurate trace of the brand asset.
 *
 * Geometry: 4 large filled circles connected by a thick rounded stroke.
 * The path rises from node 1 → arcs up to node 2 → dips deep down → node 3
 * → curves back up → node 4, forming the characteristic S/wave silhouette.
 *
 * Uses `currentColor` so any Tailwind `text-*` class controls the color.
 * Default brand color when not overridden: #1B4332 (deep forest green).
 */
export function IntegrateWiseLogo({
  variant = "icon",
  className = "h-8 w-8",
}: IntegrateWiseLogoProps) {
  // Shared logomark — viewBox 200 × 100, matching the brand proportions
  const mark = (
    <g>
      {/*
        Connecting path — thick rounded stroke.
        Node positions (cx, cy): 22,50  |  68,18  |  132,82  |  178,50
        The curve exits each node vertically (C handles go straight up/down)
        to replicate the deep loop visible in the brand asset.
      */}
      <path
        d="
          M 22 50
          C 22 18, 68 18, 68 18
          C 68 18, 68 82, 132 82
          C 132 82, 132 18, 178 50
        "
        stroke="currentColor"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Node 1 — left */}
      <circle cx="22"  cy="50" r="22" fill="currentColor" />
      {/* Node 2 — upper-centre-left */}
      <circle cx="68"  cy="18" r="22" fill="currentColor" />
      {/* Node 3 — lower-centre-right */}
      <circle cx="132" cy="82" r="22" fill="currentColor" />
      {/* Node 4 — right */}
      <circle cx="178" cy="50" r="22" fill="currentColor" />
    </g>
  )

  if (variant === "horizontal") {
    return (
      <svg
        viewBox="0 0 460 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="IntegrateWise"
        className={className}
      >
        {mark}
        <text
          x="210"
          y="72"
          fontFamily="'Inter', system-ui, sans-serif"
          fontWeight="700"
          fontSize="58"
          fill="currentColor"
          letterSpacing="-1"
        >
          IntegrateWise
        </text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 200 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="IntegrateWise"
      className={className}
    >
      {mark}
    </svg>
  )
}
