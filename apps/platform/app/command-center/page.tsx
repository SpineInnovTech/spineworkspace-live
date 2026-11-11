import { redirect } from "next/navigation";

// Legacy v0 operator entry; the customer administration route stays in (shell).
export default function LegacyCommandCenter() { redirect("/control"); }
