import { notFound, redirect } from "next/navigation";

export default async function ConnectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9_-]{1,256}$/i.test(id)) notFound();
  redirect(`/integrate/connections/${encodeURIComponent(id)}`);
}
