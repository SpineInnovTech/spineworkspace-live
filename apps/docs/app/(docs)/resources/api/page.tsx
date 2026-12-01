import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { PlatformApiReference } from "./platform-api-reference";

export default function APIPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="border-b border-border bg-gradient-to-b from-background to-muted/20 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">API Reference</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Published Gateway operations for the SpineWorkspace Platform — generated from the platform
              contract at build time, not a hand-maintained endpoint list.
            </p>
          </div>
        </div>
      </section>

      <PlatformApiReference />

      <Footer />
    </div>
  );
}