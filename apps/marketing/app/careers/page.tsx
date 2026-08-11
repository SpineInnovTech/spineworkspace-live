import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { MapPin, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers | IntegrateWise",
  description:
    "Join the IntegrateWise team — build the future of connected work.",
  alternates: { canonical: "/careers" },
};

const openRoles = [
  {
    title: "Senior Frontend Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    description:
      "Build the Workbench surface that thousands of users interact with daily.",
  },
  {
    title: "Platform Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    description:
      "Design and build the Spine, Gateway, and connector infrastructure.",
  },
  {
    title: "Product Designer",
    department: "Design",
    location: "Remote",
    type: "Full-time",
    description:
      "Shape the user experience of the self-organizing workspace.",
  },
  {
    title: "Developer Advocate",
    department: "DevRel",
    location: "Remote",
    type: "Full-time",
    description:
      "Build the developer community around IntegrateWise and MCP.",
  },
];

export default function CareersPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Careers", url: "https://integratewise.ai/careers" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Build the future of work
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              We&apos;re building a workspace where nothing is forgotten, context
              follows the work, and AI assists under human control.
            </p>
          </div>
        </section>

        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-2xl font-semibold mb-8">Open Roles</h2>
            <div className="space-y-4">
              {openRoles.map((role) => (
                <div
                  key={role.title}
                  className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{role.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {role.description}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {role.location}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {role.type}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                          {role.department}
                        </span>
                      </div>
                    </div>
                    <button className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                      Apply
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <FinalCTA />
      <Footer />
    </>
  );
}
