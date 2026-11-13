import Link from "next/link";
import { PageHeader } from "@spineworkspace/design-system";

/**
 * Planning-note heading. These pages sit outside the console shell because
 * they require a platform owner. The heading is the same component the console
 * uses, so the page has one title.
 */
export function EstateNoteHeader({
  title,
  description,
  links,
}: {
  title: string;
  description: string;
  links: { href: string; label: string }[];
}) {
  return (
    <PageHeader
      title={title}
      description={description}
      actions={
        <>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
            >
              {link.label}
            </Link>
          ))}
        </>
      }
    />
  );
}
