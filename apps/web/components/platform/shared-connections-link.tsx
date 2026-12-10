"use client";

import Link from "next/link";
import { forwardRef, type ReactNode } from "react";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections";

type SharedConnectionsLinkProps = {
  children: ReactNode;
  className?: string;
};

/** My Connections anchor. External when the control plane origin is configured. */
export const SharedConnectionsLink = forwardRef<HTMLAnchorElement, SharedConnectionsLinkProps>(
  function SharedConnectionsLink({ children, className }, ref) {
    const { href, external } = resolveSharedConnectionsHref();
    if (external) {
      return (
        <a ref={ref} href={href} className={className} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link ref={ref} href={href} className={className}>
        {children}
      </Link>
    );
  },
);
