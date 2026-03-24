import React from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  // Simple layout wrapper for subpages
  return (
    <div className="min-h-screen bg-white">
      {children}
    </div>
  );
}
