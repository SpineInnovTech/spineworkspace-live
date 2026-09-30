import type { ReactNode, CSSProperties } from "react";

// SpineWorkspace Design Language v1 — foundation tokens (packages/design-system).
// Values are CSS variables from @spineworkspace/design-system/styles.css, so every
// surface follows the foundation's light/dark modes. No hex/rgb literals (contract §7.1).
export const colors = {
  background: "var(--iw-bg-primary)",
  surface: "var(--iw-bg-card)",
  surfaceLight: "var(--iw-bg-elevated)",
  border: "var(--iw-border)",
  borderLight: "var(--iw-border-strong)",
  text: "var(--iw-text-primary)",
  textSecondary: "var(--iw-text-secondary)",
  textMuted: "var(--iw-text-muted)",
  accent: "var(--iw-primary)",
  accentLight: "var(--iw-primary-hover)",
  // Legacy soft-accent text: the foundation has no accent-text token; secondary is the nearest role.
  accentMuted: "var(--iw-text-secondary)",
  success: "var(--iw-success)",
  warning: "var(--iw-warning)",
  error: "var(--iw-danger)",
  blue: "var(--iw-info)",
  // purple has no foundation equivalent (SPINE_DESIGN_LANGUAGE_V1 §3.1 defines no purple
  // semantic). Mapped to secondary text until the contract introduces a token for it.
  purple: "var(--iw-text-secondary)",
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
  sm: "var(--iw-radius-sm)",
  md: "var(--iw-radius)",
  lg: "var(--iw-radius-lg)",
  xl: "calc(var(--iw-radius) + 4px)",
};

export const fonts = {
  mono: "var(--iw-font-mono)",
  sans: "var(--iw-font-sans)",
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
      background: "var(--iw-primary-soft)",
      borderColor: colors.accentMuted,
      color: colors.accentMuted,
    },
    success: {
      background: "var(--iw-success-soft)",
      borderColor: colors.success,
      color: colors.success,
    },
    warning: {
      background: "var(--iw-warning-soft)",
      borderColor: colors.warning,
      color: colors.warning,
    },
    error: {
      background: "var(--iw-danger-soft)",
      borderColor: colors.error,
      color: colors.error,
    },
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
    primary: {
      background: colors.accent,
      color: "var(--iw-primary-foreground)",
      border: "none",
    },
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
