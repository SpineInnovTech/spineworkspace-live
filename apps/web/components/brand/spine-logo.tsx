type SpineLogoProps = {
  className?: string;
  variant?: "on-light" | "on-dark";
  "aria-hidden"?: boolean;
};

/**
 * SpineWorkspace logomark — the woven three-strand mark with the pink
 * Cognitive Twin / IQ hub node (canonical: public/spineworkspace-logomark-woven.svg).
 * Square viewBox for h-8 w-8 containers without clipping.
 */
export function SpineLogo({
  className = "",
  variant = "on-light",
  "aria-hidden": ariaHidden = true,
}: SpineLogoProps) {
  const onDark = variant === "on-dark";
  const strand = onDark ? "#FFFFFF" : "#3F3182";
  const hubFill = onDark ? "rgba(255,255,255,0.08)" : "#F4F4F6";
  const hubStroke = onDark ? "rgba(255,255,255,0.35)" : "#E2E8F0";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
      role={ariaHidden ? undefined : "img"}
    >
      {!ariaHidden ? <title>SpineWorkspace</title> : null}
      {/* Outer hub circle */}
      <circle cx="20" cy="20" r="16" fill={hubFill} stroke={hubStroke} strokeWidth="1.5" />
      {/* Left strand */}
      <path d="M14 26C14 22 14 18 14 14" stroke={strand} strokeWidth="2.4" strokeLinecap="round" />
      {/* Right strand */}
      <path d="M26 26C26 22 26 18 26 14" stroke={strand} strokeWidth="2.4" strokeLinecap="round" />
      {/* Middle strand — top weave */}
      <path d="M20 24C19 21.5 18.5 19 18.5 16.5" stroke={strand} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 24C21 21.5 21.5 19 21.5 16.5" stroke={strand} strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
      {/* Middle strand — bottom weave */}
      <path d="M20 24C21 26.5 21.5 29 21.5 31" stroke={strand} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 24C19 26.5 18.5 29 18.5 31" stroke={strand} strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
      {/* Cognitive Twin / IQ hub node */}
      <circle cx="27.5" cy="11.5" r="3" fill="#E94B8A" />
      <circle cx="27.5" cy="11.5" r="4.5" stroke="#E94B8A" strokeWidth="1" opacity="0.25" />
    </svg>
  );
}
