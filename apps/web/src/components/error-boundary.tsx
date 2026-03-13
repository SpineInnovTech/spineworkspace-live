/**
 * App-level error boundary — satisfies Rule 7 (comprehensive error boundaries).
 * Catches render errors in the tree and shows an actionable recovery UI.
 */
import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Optional fallback (node or render function) */
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("[ErrorBoundary]", error, errorInfo.componentStack);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (typeof fallback === "function") {
        return fallback(error, this.reset);
      }
      if (fallback) {
        return fallback;
      }
      return (
        <div
          className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 bg-background text-foreground"
          role="alert"
          aria-live="assertive"
        >
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground max-w-md text-center">
            {error.message}
          </p>
          <button
            type="button"
            onClick={this.reset}
            className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Try again"
          >
            Try again
          </button>
        </div>
      );
    }

    return children;
  }
}
