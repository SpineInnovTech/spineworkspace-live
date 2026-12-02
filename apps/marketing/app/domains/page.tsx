import type { Metadata } from "next";
import Link from "next/link";

import pages from "@/lib/domains/domain-pages.json";

export const metadata: Metadata = { title: "Domains — SpineWorkspace" };

export default function DomainsIndex() {
  const domains = Object.values(pages).sort((a, b) => Number(a.num) - Number(b.num));
  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-16 lg:px-8">
      <p className="text-[13px] font-semibold" style={{ color: "#1A5CFF" }}>Domains</p>
      <h1 className="mt-4 text-[36px] font-bold tracking-[-0.035em] sm:text-[48px]">Same Spine. Different work.</h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed" style={{ color: "#5E6785" }}>
        Each domain is a projection of the same business context. Nine domain pages are published from the
        supplied designs; Finance (07), Product (09) and Engineering (10) have no design yet.
      </p>
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => (
          <li key={domain.slug}>
            <Link href={`/domains/${domain.slug}`} className="flex h-full flex-col rounded-xl border p-5" style={{ borderColor: "#E2E8F2" }}>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "#9AA3BC" }}>{domain.num} / 12</span>
              <span className="mt-2 text-[17px] font-semibold">{domain.name}</span>
              <span className="mt-1 text-[13px] leading-relaxed" style={{ color: "#5E6785" }}>{domain.h1}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
