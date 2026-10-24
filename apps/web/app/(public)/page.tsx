import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { canonicalProductPath, publicSolutionForHost, publicSolutionForLegacyHost, publicSolutions } from "@spineworkspace/workbench-config";
import { SpineSelfOrganizingLanding } from "@/components/spine-self-organizing-landing";
import { SolutionLanding } from "./_components/solution-landing";
import { productOrigin, solutionCapture } from "./_components/solution-landing-data";

const defaultMetadata: Metadata = {
  title: "SpineWorkspace — The Self-Organizing Workspace | SpineWorkspace",
  description:
    "SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now. Not a dashboard. A compiled projection of work.",
  openGraph: {
    title: "SpineWorkspace — The Self-Organizing Workspace",
    description:
      "One spine. Every operation. Governed. SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const solution = publicSolutionForHost(incoming.get("host") ?? "");
  if (!solution) return defaultMetadata;
  return { title: `${solution.label} — SpineWorkspace`, description: solution.description,
    alternates: { canonical: solution.origin },
    openGraph: { title: `${solution.label} — SpineWorkspace`, description: solution.description, url: solution.origin, images: [{ url: `${productOrigin}/opengraph-image.png`, width: 1200, height: 630, alt: "SpineWorkspace logo" }] },
    twitter: { card: "summary_large_image", title: `${solution.label} — SpineWorkspace`, images: [`${productOrigin}/twitter-image.png`] },
  };
}
export default async function Home({ searchParams }: { searchParams: Promise<Record<string,string | string[] | undefined>> }) {
  const incoming = await headers();
  const query = await searchParams;
  const returnPath = canonicalProductPath(typeof query.next === "string" ? query.next : null) ?? undefined;
  const solution = publicSolutionForHost(incoming.get("host") ?? "");
  if (solution) return <SolutionLanding solution={solution} solutions={publicSolutions()} capture={solutionCapture(solution)} productOrigin={productOrigin} returnPath={returnPath} />;
  const legacy = publicSolutionForLegacyHost(incoming.get("host") ?? "");
  if (legacy) {
    const target = new URL(legacy.origin);
    if (returnPath) target.searchParams.set("next", returnPath);
    if ((incoming.get("host") ?? "").startsWith("technical-account-success.") && !returnPath) target.searchParams.set("next", "/work/domains/customer-success/dashboard?projection=technical-account-success");
    for (const [key,value] of Object.entries(query)) if (/^utm_(source|medium|campaign|content|term)$/.test(key) && typeof value === "string" && value.length <= 200) target.searchParams.set(key,value);
    redirect(target.toString());
  }
  return <SpineSelfOrganizingLanding />;
}
