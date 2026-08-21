import { notFound } from "next/navigation";
import { Metadata } from "next";
import { PUBLIC_SOLUTIONS } from "@/lib/solution-taxonomy";
import { SolutionPage } from "@/components/solution-page";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

interface SolutionPageProps {
  params: {
    solution: string;
  };
}

export async function generateMetadata({ params }: SolutionPageProps): Promise<Metadata> {
  const solution = PUBLIC_SOLUTIONS.find((s) => s.id === params.solution);
  
  if (!solution) {
    return {
      title: "Solution Not Found — Spine Workspace",
      description: "The requested solution could not be found.",
    };
  }

  return {
    title: `${solution.name} — Spine Workspace | IntegrateWise`,
    description: solution.description,
    openGraph: {
      title: `${solution.name} — Spine Workspace | IntegrateWise`,
      description: solution.description,
    },
  };
}

export default function SolutionDetailPage({ params }: SolutionPageProps) {
  const solution = PUBLIC_SOLUTIONS.find((s) => s.id === params.solution);
  
  if (!solution) {
    notFound();
  }

  return (
    <>
      <Navigation />
      <main>
        <SolutionPage solution={solution} />
      </main>
      <Footer />
    </>
  );
}
