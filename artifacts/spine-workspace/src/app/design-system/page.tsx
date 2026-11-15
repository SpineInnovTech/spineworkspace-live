import type { Metadata } from "next";
import { DesignSystemShowcase } from "./showcase";

export const metadata: Metadata = {
  title: "Design System — SpineWorkspace",
  description:
    "SpineWorkspace Design Language v1 — One visual system. Multiple product surfaces. One interaction grammar.",
};

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
