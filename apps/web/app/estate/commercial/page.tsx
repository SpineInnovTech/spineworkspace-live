import type { Metadata } from "next";
import { CommercialPlaybook } from "@/components/estate/commercial-playbook";

export const metadata: Metadata = {
  title: "Commercial Playbook — Monetize Without Merging | SpineWorkspace",
  description:
    "How to make 30 SpineWorkspace surfaces commercial without merging codebases. Three paths, per-workbench pricing, and the minimal technical checklist to start charging.",
};

export default function CommercialPage() {
  return <CommercialPlaybook />;
}
