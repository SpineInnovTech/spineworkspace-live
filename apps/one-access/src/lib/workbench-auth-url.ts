import { normalizeReturnTo } from "@spineworkspace/contracts";

export type AuthEntryParams = Record<string, string | string[] | undefined>;

const WORKBENCH_ORIGIN = "https://app.spineworkspace.com";

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function workspaceReturnPath(value: string | undefined): string | null {
  const requested = normalizeReturnTo(value, [WORKBENCH_ORIGIN]);
  if (!requested || requested.includes("\\")) return null;
  const path = requested.split(/[?#]/, 1)[0];
  if ((path !== "/workspace" && !path.startsWith("/workspace/")) || /%2f|%5c/i.test(path)) return null;
  try {
    const parsed = new URL(requested, WORKBENCH_ORIGIN);
    return parsed.origin === WORKBENCH_ORIGIN && parsed.pathname === path ? requested : null;
  } catch {
    return null;
  }
}

export function workbenchAuthUrl(action: "login" | "signup", params: AuthEntryParams): string {
  const target = new URL(`/${action}`, WORKBENCH_ORIGIN);

  for (const key of ["return", "returnTo", "next"] as const) {
    const requested = workspaceReturnPath(firstValue(params[key]));
    if (requested) {
      target.searchParams.set("next", requested);
      break;
    }
  }

  for (const key of ["solution", "entry_domain", "domain"] as const) {
    const hint = firstValue(params[key]);
    if (hint && /^[a-z0-9-]{1,64}$/i.test(hint)) {
      target.searchParams.set("entry_domain", hint);
      break;
    }
  }

  return target.toString();
}
