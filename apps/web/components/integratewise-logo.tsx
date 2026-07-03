interface IntegrateWiseLogoProps {
  /**
   * "icon"       — logomark only (default)
   * "horizontal" — logomark + "IntegrateWise" wordmark side-by-side
   */
  variant?: "icon" | "horizontal"
  /**
   * Logo style/color variant
   * "forest"    — deep forest green (default)
   * "paper"     — warm brown/tan
   * "brand"     — brand blue
   * "white"     — white monochrome
   */
  style?: "forest" | "paper" | "brand" | "white"
  className?: string
}

/**
 * IntegrateWise logomark with multiple style variants.
 * 
 * Supports both vector (default) and SVG image rendering.
 * For icon variant, uses the new illustrated leaf-inspired mark in various colors.
 */
export function IntegrateWiseLogo({
  variant = "icon",
  style = "forest",
  className = "h-8 w-8",
}: IntegrateWiseLogoProps) {
  // Map style to SVG file
  const styleMap: Record<string, string> = {
    forest: "/logo-forest.svg",
    paper: "/logo-paper.svg",
    brand: "/logo-brand-blue.svg",
    white: "/logo-white.svg",
  }

  const logoSrc = styleMap[style] || styleMap.forest

  if (variant === "icon") {
    return (
      <img
        src={logoSrc}
        alt="IntegrateWise"
        role="img"
        className={className}
      />
    )
  }

  // Horizontal variant with text
  if (variant === "horizontal") {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src={logoSrc}
          alt="IntegrateWise"
          className="h-full w-auto"
        />
        <span className="text-lg font-bold">IntegrateWise</span>
      </div>
    )
  }

  return null
}
