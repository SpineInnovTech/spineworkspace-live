import { redirect } from "next/navigation";
import { isValidDomainRoute } from "@/components/l1/domain-route-manifest";
import { notFound } from "next/navigation";

interface DomainPageProps {
  params: Promise<{ domain: string }>;
}

export default async function DomainPage({ params }: DomainPageProps) {
  const { domain } = await params;

  if (!isValidDomainRoute(domain)) {
    notFound();
  }

  redirect(`/domains/${domain}/dashboard`);
}