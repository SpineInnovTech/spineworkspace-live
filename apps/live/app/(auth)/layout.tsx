import { ReactNode } from "react";
import { Database, GitCompareArrows, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/patterns/brand-mark";

const highlights = [
  { icon: Database, title: "Adaptive Spine", body: "One canonical Digital Memory layer across every connected system." },
  { icon: GitCompareArrows, title: "Continuity Bridge", body: "Context stays synchronized wherever your team works." },
  { icon: ShieldCheck, title: "Governed by default", body: "Every automated action is policy-checked before it runs." },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_45%)]" />
        <BrandMark size="md" className="relative [&_span]:text-white" />
        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight text-white">
            Total continuity across your tools, teams, and data.
          </h1>
          <p className="mt-4 text-indigo-100">
            One login, one workspace, one governed Digital Memory.
          </p>
          <div className="mt-10 space-y-5">
            {highlights.map((h) => (
              <div key={h.title} className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <h.icon className="size-4.5 text-white" />
                </div>
                <div>
                  <div className="font-medium text-white">{h.title}</div>
                  <div className="text-sm text-indigo-100/90">{h.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-indigo-100/70">Your data stays yours. We never sell or share it.</p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col items-center justify-center bg-background p-6 lg:w-1/2 lg:p-8">
        <div className="mb-8 lg:hidden">
          <BrandMark size="md" />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
