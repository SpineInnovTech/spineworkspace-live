import Link from "next/link";
export default function ConsentPage() {
  return <main className="mx-auto max-w-lg p-6 space-y-4"><h1 className="text-xl font-semibold">Access consent</h1><p role="status">Consent requests are currently unavailable. Return to the requesting application and try again.</p><Link href="/profile" className="underline">Open your profile</Link></main>;
}
