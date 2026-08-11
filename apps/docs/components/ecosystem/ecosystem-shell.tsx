"use client";

import React from "react";

export function EcosystemShell({
  _section,
  children,
}: {
  _section?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col min-h-[calc(100vh-3.5rem)] px-4 sm:px-6">
      {children}
    </div>
  );
}
