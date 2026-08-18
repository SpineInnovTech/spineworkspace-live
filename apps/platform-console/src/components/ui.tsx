import type { ReactNode, CSSProperties } from "react";

export const colors = {
  background: "#0b100d",
  surface: "#0e1511",
  surfaceLight: "#101612",
  border: "#273229",
  borderLight: "#2f4634",
  text: "#edf3ee",
  textSecondary: "#aeb9b0",
  textMuted: "#91b999",
  accent: "#10b981",
  accentLight: "#6ee7b7",
  accentMuted: "#9fc7a7",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  blue: "#3b82f6",
  purple: "#a855f7",
};

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "20px",
  "2xl": "28px",
  "3xl": "44px",
};

export const radius = {
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "14px",
};

export const fonts = {
  mono: "ui-monospace, 'Courier New', monospace",
  sans: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

// Typography Tokens
export function Eyebrow({ children, ...props }: { children: ReactNode } & Record<string, any>) {
  return (
    <div
      style={{
        color: colors.textMuted,
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function Heading1({ children, ...props }: { children: ReactNode } & Record<string, any>) {
  return (
    <h1
      style={{
        fontSize: 42,
        lineHeight: 1.08,
        letterSpacing: "-0.04em",
        margin: 0,
        color: colors.text,
      }}
      {...props}
    >
      {children}
    </h1>
  );
}

export function Heading2({ children, ...props }: { children: ReactNode } & Record<string, any>) {
  return (
    <h2
      style={{
        fontSize: 28,
        lineHeight: 1.12,
        letterSpacing: "-0.02em",
        margin: 0,
        color: colors.text,
      }}
      {...props}
    >
      {children}
    </h2>
  );
}

export function Heading3({ children, ...props }: { children: ReactNode } & Record<string, any>) {
  return (
    <h3
      style={{
        fontSize: 18,
        lineHeight: 1.2,
        letterSpacing: "-0.01em",
        margin: 0,
        color: colors.text,
      }}
      {...props}
    >
      {children}
    </h3>
  );
}

export function Text({
  children,
  variant = "body",
  ...props
}: { children: ReactNode; variant?: "body" | "small" | "caption" } & Record<string, any>) {
  const sizes = {
    body: { fontSize: 15, lineHeight: 1.65 },
    small: { fontSize: 14, lineHeight: 1.55 },
    caption: { fontSize: 12, lineHeight: 1.5 },
  };
  return (
    <p style={{ color: colors.textSecondary, margin: 0, ...sizes[variant] }} {...props}>
      {children}
    </p>
  );
}

// Layout Components
export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "error";
}) {
  const variants = {
    default: {
      background: "rgba(16, 185, 129, 0.1)",
      borderColor: colors.accentMuted,
      color: colors.accentMuted,
    },
    success: {
      background: "rgba(16, 185, 129, 0.1)",
      borderColor: colors.success,
      color: colors.success,
    },
    warning: {
      background: "rgba(245, 158, 11, 0.1)",
      borderColor: colors.warning,
      color: colors.warning,
    },
    error: { background: "rgba(239, 68, 68, 0.1)", borderColor: colors.error, color: colors.error },
  };
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        border: `1px solid ${variants[variant].borderColor}`,
        borderRadius: 999,
        padding: "5px 10px",
        ...variants[variant],
      }}
    >
      {children}
    </span>
  );
}

export function Card({ children, ...props }: { children: ReactNode } & Record<string, any>) {
  return (
    <div
      style={{
        border: `1px solid ${colors.border}`,
        background: colors.surfaceLight,
        borderRadius: radius.lg,
        padding: spacing.lg,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  ...props
}: { children: ReactNode; variant?: "primary" | "secondary" | "ghost" } & Record<string, any>) {
  const variants = {
    primary: { background: colors.accent, color: colors.background, border: "none" },
    secondary: {
      background: "transparent",
      color: colors.accentLight,
      border: `1px solid ${colors.borderLight}`,
    },
    ghost: { background: "transparent", color: colors.textSecondary, border: "none" },
  };
  return (
    <button
      style={{
        padding: `${spacing.sm} ${spacing.lg}`,
        borderRadius: radius.md,
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.2s",
        ...variants[variant],
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusIndicator({
  status,
}: {
  status: "healthy" | "warning" | "error" | "unknown";
}) {
  const statusColors = {
    healthy: colors.success,
    warning: colors.warning,
    error: colors.error,
    unknown: colors.textMuted,
  };
  return (
    <div
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: statusColors[status],
        marginRight: spacing.sm,
      }}
    />
  );
}

export function Tab({
  active,
  children,
  ...props
}: { active?: boolean; children: ReactNode } & Record<string, any>) {
  return (
    <button
      style={{
        padding: `${spacing.sm} ${spacing.md}`,
        borderRadius: radius.md,
        background: active ? colors.surface : "transparent",
        color: active ? colors.accent : colors.textSecondary,
        border: "none",
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.2s",
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export function Table({ columns, rows }: { columns: string[]; rows: any[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                style={{
                  textAlign: "left",
                  padding: spacing.md,
                  borderBottom: `1px solid ${colors.border}`,
                  color: colors.textMuted,
                  fontWeight: 700,
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} style={{ borderBottom: `1px solid ${colors.border}` }}>
              {columns.map((col) => (
                <td key={col} style={{ padding: spacing.md, color: colors.textSecondary }}>
                  {row[col.toLowerCase().replace(/\s+/g, "")] || "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
