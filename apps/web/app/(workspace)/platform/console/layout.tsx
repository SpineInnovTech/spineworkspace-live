import type { ReactNode } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { readEstateAccess } from "@/lib/server/estate-access";

export default async function EstateLayout({ children }: { children: ReactNode }) {
  const access = await readEstateAccess(new Headers(await headers()));
  if (access.status !== 200) return <section className="p-6 space-y-3" role="alert">
    <h1 className="text-xl font-semibold">{access.status >= 500 ? "Platform console unavailable" : "Platform operator access required"}</h1>
    <p>{access.message}</p><Link href="/platform" className="underline">Back to Platform</Link>
  </section>;
  return children;
}
