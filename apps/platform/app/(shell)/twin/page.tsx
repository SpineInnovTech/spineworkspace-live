import type { Metadata } from "next";

import { TwinWorkbench } from "@/components/twin/twin-workbench";

export const metadata: Metadata = {
  title: "Twin · SpineWorkspace Platform",
  description:
    "The shared Platform Twin operating surface: authorized intent, bounded evidence, real model output and durable run provenance.",
};

export default function TwinPage() {
  return <TwinWorkbench />;
}
