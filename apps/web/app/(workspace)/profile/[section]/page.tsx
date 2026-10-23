import { notFound } from "next/navigation";
import Link from "next/link";
const SECTIONS: Record<string, string> = { sessions: "Sessions", security: "Security", activity: "Personal activity" };
export default async function ProfileSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  return <section className="p-6 space-y-4"><h1 className="text-xl font-semibold">{SECTIONS[section]}</h1><p role="status">This feature is currently unavailable.</p><Link href="/profile" className="underline">Profile and preferences</Link></section>;
}
