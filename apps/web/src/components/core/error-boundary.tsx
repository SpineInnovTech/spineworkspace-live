import React from "react";

/**
 * ErrorBoundary — standalone, no external dependencies.
 * Extracted from AppShell so routes.tsx can import it without
 * eagerly pulling the entire AppShell module chain.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            background: "#0e1410",
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div style={{ maxWidth: 480, textAlign: "center" }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 12, color: "#f87171" }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: 14, color: "#9ca3af", marginBottom: 20 }}>
              An unexpected error occurred.
            </p>
            {this.state.error && (
              <pre
                style={{
                  textAlign: "left",
                  fontSize: 12,
                  background: "rgba(0,0,0,0.4)",
                  padding: 16,
                  borderRadius: 8,
                  overflow: "auto",
                  maxHeight: 160,
                  color: "#fca5a5",
                  marginBottom: 20,
                  border: "1px solid rgba(248,113,113,0.2)",
                }}
              >
                {this.state.error.message}
                {"\n"}
                {this.state.error.stack?.split("\n").slice(1, 4).join("\n")}
              </pre>
            )}
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: "10px 20px",
                  background: "#B8943F",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 500,
                  minHeight: 44,
                }}
              >
                Try Again
              </button>
              <button
                onClick={() => {
                  window.location.href = "/dev/unified/work/dashboard";
                }}
                style={{
                  padding: "10px 20px",
                  background: "rgba(255,255,255,0.08)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 500,
                  minHeight: 44,
                }}
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
