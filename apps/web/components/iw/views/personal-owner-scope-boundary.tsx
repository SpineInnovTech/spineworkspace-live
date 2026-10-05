"use client";

import * as React from "react";

/**
 * Personal Work surfaces are owner-scoped. Organizational publication is a separate governed transition.
 */
export function PersonalOwnerScopeBoundary({
  children,
  domainId,
}: {
  children: React.ReactNode;
  domainId: string;
}) {
  if (domainId !== "personal") {
    return <>{children}</>;
  }

  return (
    <div data-owner-scope="personal" data-org-publication="blocked" className="min-h-0 flex-1">
      <p className="sr-only">
        Personal owner scope — Twin context and memory remain private until an explicit governed
        publication transition.
      </p>
      {children}
    </div>
  );
}
