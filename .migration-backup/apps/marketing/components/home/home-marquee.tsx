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
    <nav className="border-y border-[#c5d8ec] bg-white" aria-label="Parts of the workspace">
      <ul className="mx-auto flex max-w-[1280px] flex-wrap">
        {SURFACES.map((surface) => (
          <li key={surface.name} className="min-w-[9.5rem] flex-1">
            <Link
              href={surface.href}
              className="flex min-h-14 items-center px-5 text-sm font-semibold text-[#082b5e] underline-offset-4 hover:bg-[#eef5fb] hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#006fe8]"
            >
              {surface.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
