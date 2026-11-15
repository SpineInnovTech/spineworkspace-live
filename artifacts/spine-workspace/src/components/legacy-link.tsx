import type { AnchorHTMLAttributes, PropsWithChildren } from "react";

type LegacyLinkProps = PropsWithChildren<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>;

/** Client-side replacement for the imported app's next/link usage. */
export default function LegacyLink({
  href,
  children,
  ...props
}: LegacyLinkProps) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
