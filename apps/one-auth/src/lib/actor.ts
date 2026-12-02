// Never accept tenancy or roles from URL parameters or Clerk organization claims.
export async function readActor(token: string, origin: string | undefined, fetcher = fetch): Promise<Record<string, unknown> | null> {
  if (!token || !origin) return null;
  const url = new URL(origin);
  if (url.protocol !== "https:" || !["gateway.spineworkspace.com","gateway.test.spineworkspace.com"].includes(url.hostname) || url.port || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
  const response = await fetcher(new URL("/api/v1/workbench/actor", url), {headers:{authorization:`Bearer ${token}`,accept:"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)}).catch(()=>null);
  if (!response?.ok) return null;
  const actor: unknown = await response.json().catch(()=>null);
  if (!actor || typeof actor !== "object" || Array.isArray(actor)) return null;
  return actor as Record<string,unknown>;
}
