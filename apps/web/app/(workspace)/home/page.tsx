import type { Metadata } from "next";
import { HomeIASurface } from "./_components/home-ia-surface";

export const metadata: Metadata = {
  title: "Home – Daily Brief",
  description: "Your operational command centre - daily brief assembled by Twin every session",
};

export default async function HomePage() {
  return <HomeIASurface />;
}
