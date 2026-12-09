import React from "react";

export function SpineLogoMark({
  size = 24,
  inverted = false,
}: {
  size?: number;
  inverted?: boolean;
}) {
  const stroke = inverted ? "#FFFFFF" : "#4F46E5";
  const nodeFill = inverted ? "#818CF8" : "#4F46E5";
  const bg = inverted ? "rgba(79, 70, 229, 0.25)" : "#EEF2FF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="7" fill={bg} />
      <path
        d="M14 5.5V22.5"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8.5 9.5H19.5M7.5 14H20.5M8.5 18.5H19.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="9.5" r="2.1" fill={nodeFill} />
      <circle cx="14" cy="14" r="2.4" fill={inverted ? "#FFFFFF" : "#0F172A"} />
      <circle cx="14" cy="18.5" r="2.1" fill={nodeFill} />
    </svg>
  );
}

export type SpinePillTone =
  | "verified"
  | "partial"
  | "contract"
  | "unavailable"
  | "not-configured";

const PILL_STYLES: Record<
  SpinePillTone,
  { bg: string; text: string; dot: string; border: string }
> = {
  verified: {
    bg: "#ECFDF5",
    text: "#059669",
    dot: "#059669",
    border: "#A7F3D0",
  },
  partial: {
    bg: "#FFFBEB",
    text: "#D97706",
    dot: "#D97706",
    border: "#FDE68A",
  },
  contract: {
    bg: "#EEF2FF",
    text: "#4F46E5",
    dot: "#4F46E5",
    border: "#C7D2FE",
  },
  unavailable: {
    bg: "#FFF1F2",
    text: "#E11D48",
    dot: "#E11D48",
    border: "#FECDD3",
  },
  "not-configured": {
    bg: "#F1F5F9",
    text: "#64748B",
    dot: "#64748B",
    border: "#E2E8F0",
  },
};

export function StatusPill({
  tone,
  children,
  dot = true,
  mono = false,
}: {
  tone: SpinePillTone;
  children: React.ReactNode;
  dot?: boolean;
  mono?: boolean;
}) {
  const s = PILL_STYLES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${
        mono ? "spine-mono" : ""
      }`}
      style={{
        backgroundColor: s.bg,
        color: s.text,
        border: `1px solid ${s.border}`,
      }}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: s.dot }}
        />
      )}
      {children}
    </span>
  );
}
