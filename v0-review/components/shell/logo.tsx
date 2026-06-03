type LogoProps = {
  /** Color of the mark strokes and nodes */
  color?: string;
  /** Pixel height of the mark */
  size?: number;
  className?: string;
};

/**
 * IntegrateWise brand mark — the exact node-connector sigil from the brand sheet.
 * A continuous wave linking five nodes: a large left node curving up and down to
 * two pin nodes, into a central node with a dropped stem, ending in a right node.
 */
export function LogoMark({ color = "#FAF8F5", size = 16, className }: LogoProps) {
  return (
    <svg
      width={(size * 44) / 32}
      height={size}
      viewBox="0 0 44 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* connectors */}
      <path
        d="M7 16 C7 7, 13 7, 16 7"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M16 7 C22 7, 22 16, 22 16"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M22 16 C22 25, 28 25, 28 25"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M22 16 C22 7, 31 7, 34 16"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* nodes */}
      <circle cx="6" cy="16" r="5" fill={color} />
      <circle cx="16" cy="7" r="3" fill={color} />
      <circle cx="22" cy="16" r="3" fill={color} />
      <circle cx="29" cy="25" r="3" fill={color} />
      <circle cx="37" cy="16" r="5" fill={color} />
    </svg>
  );
}
