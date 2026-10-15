import type { Metadata } from "next";
import { BlueprintWorkbench } from "@/components/workbench/blueprint";

export const metadata: Metadata = {
  title: "Home – Daily Brief",
  description: "Your operational command centre - daily brief assembled by Twin every session",
};

export default function HomePage() {
  return <BlueprintWorkbench />;
}
