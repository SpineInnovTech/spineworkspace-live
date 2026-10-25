import Link from "next/link";

import { Marquee } from "@/components/ui/marquee";

const SURFACES = [
  { name: "Fabric", href: "/platform/fabric" },
  { name: "Workbench", href: "/platform/workbench" },
  { name: "Twin", href: "/platform/twin" },
  { name: "Runtime", href: "/platform/runtime" },
  { name: "Spine Network", href: "/platform/spine-network" },
] as const;

export function HomeMarquee() {
  return (
    <section className="ws-logo-cloud ws-logo-cloud-magic" aria-label="Parts of the workspace">
      <p>One workspace</p>
      <div className="ws-marquee-magic">
        <Marquee pauseOnHover className="[--gap:2.75rem]" repeat={3}>
          {SURFACES.map((surface) => (
            <Link
              key={surface.name}
              href={surface.href}
              className="ws-marquee-link whitespace-nowrap text-sm font-medium text-[var(--ws-text-soft)] transition-colors hover:text-[var(--ws-text)]"
            >
              {surface.name}
            </Link>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
