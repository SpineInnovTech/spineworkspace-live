import { redirect } from "next/navigation";
import { compatibilityDestination } from "@spineworkspace/workbench-config";
export default async function CompatibilityPage({ params, searchParams }: { params: Promise<{ surface: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) value.forEach((entry) => query.append(key, entry));
    else if (value !== undefined) query.append(key, value);
  }
  const destination = compatibilityDestination("platform", "/control/" + encodeURIComponent((await params).surface) + "" + (query.size ? `?${query}` : ""));
  const origin = process.env.WEB_APP_URL || process.env.NEXT_PUBLIC_WEB_URL || process.env.IW_APP_URL || process.env.NEXT_PUBLIC_IW_APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (destination && origin) {
    const url = new URL(destination, origin);
    if (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) redirect(url.toString());
  }
  return <main><h1>Product entry unavailable</h1><p>Please try again later.</p></main>;
}
