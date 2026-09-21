import { HomeIAView } from "@/components/views/home-ia-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home – Daily Brief",
  description: "Your operational command centre - daily brief assembled by Twin every session",
};

export default function HomePage() {
  return <HomeIAView />;
}
