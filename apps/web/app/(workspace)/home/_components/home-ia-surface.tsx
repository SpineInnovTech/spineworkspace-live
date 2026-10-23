import { headers } from "next/headers";

import { loadHomeBusinessContextInitial } from "@/lib/server/load-home-business-context";

import { HomeIAView } from "@/components/views/home-ia-view";

export async function HomeIASurface() {
  const initial = await loadHomeBusinessContextInitial(new Headers(await headers()));
  return <HomeIAView initial={initial} />;
}
