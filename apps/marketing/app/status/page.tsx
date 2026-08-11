import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { CheckCircle, AlertTriangle, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Status | IntegrateWise",
  description: "Real-time status of IntegrateWise services and infrastructure.",
  alternates: { canonical: "/status" },
};

const services = [
  { name: "Platform API", status: "operational" },
  { name: "Gateway", status: "operational" },
  { name: "Spine", status: "operational" },
  { name: "MCP Pool", status: "operational" },
  { name: "Connector Sync", status: "operational" },
  { name: "Knowledge", status: "operational" },
  { name: "Intelligence", status: "operational" },
  { name: "Web App", status: "operational" },
];

export default function StatusPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Status", url: "https://integratewise.ai/status" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 mb-8">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <h1 className="text-3xl font-bold">All Systems Operational</h1>
            </div>

            <div className="space-y-3">
              {services.map((service) => (
                <div
                  key={service.name}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card"
                >
                  <span className="font-medium">{service.name}</span>
                  <span className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    Operational
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-12 p-6 rounded-xl border bg-card">
              <h2 className="text-lg font-semibold mb-4">Recent Incidents</h2>
              <p className="text-muted-foreground">
                No incidents reported in the last 30 days.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
