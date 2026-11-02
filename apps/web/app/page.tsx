import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { webRootDestination } from "@/lib/root-entry";

/** Hostnames choose an existing entry surface; its normal access checks still apply. */
export default async function Home() {
  const requestHeaders = await headers();
  redirect(webRootDestination(publicRequestOrigin(requestHeaders)));
}
