import Link from "@/components/marketing-link";

const SURFACES = [
  { name: "Fabric", href: "/platform/fabric" },
  { name: "Workbench", href: "/platform/workbench" },
  { name: "Twin", href: "/platform/twin" },
  { name: "Runtime", href: "/platform/runtime" },
  { name: "Spine Network", href: "/platform/spine-network" },
] as const;

export function HomeMarquee() {
  return (
    <section
      className="border-y border-[#D6E8F8] bg-white py-4"
      aria-label="Parts of the workspace"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 sm:px-8 lg:px-12">
        <p className="text-sm font-semibold text-[#4E607A]">One workspace</p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {SURFACES.map((surface) => (
            <li key={surface.name}>
              <Link
                href={surface.href}
                className="inline-flex min-h-11 items-center rounded text-sm font-medium text-[#4E607A] hover:text-[#0055B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055B8]"
              >
                {surface.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
