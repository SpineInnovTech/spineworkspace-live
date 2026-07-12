export const clerkAppearance = {
  variables: {
    colorPrimary: "#4f46e5",
    colorText: "#1e1b3a",
    colorTextSecondary: "#6b7280",
    colorBackground: "#ffffff",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    card: "shadow-none border border-border p-0",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-sm normal-case",
    footerAction: "hidden",
  },
} as const;
