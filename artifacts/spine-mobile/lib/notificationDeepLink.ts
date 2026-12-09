export const APPROVAL_DEEP_LINK_SCHEME = 'spine-mobile';
export const PLAN_ID_REGEX = /^xpl_[\w-]{1,150}$/;
export const TEST_PLAN_ID_REGEX = /^xpl_test(?:_[\w-]{1,120})?$/;

const SCHEME_PREFIX_REGEX = /^spine-mobile:\/\//i;
const PATH_PLAN_ID_REGEX = /^\/approval\/(xpl_[\w-]{1,150})(?:\/)?(?:[?#].*)?$/;

export function isValidApprovalPlanId(planId: unknown): planId is string {
  return typeof planId === 'string' && PLAN_ID_REGEX.test(planId.trim());
}

export function isTestApprovalPlanId(
  planId: string | null | undefined,
): boolean {
  if (typeof planId !== 'string') return false;
  return TEST_PLAN_ID_REGEX.test(planId.trim());
}

export function extractApprovalPlanIdFromPath(path: unknown): string | null {
  if (typeof path !== 'string') return null;
  const trimmed = path.trim();
  const match = trimmed.match(PATH_PLAN_ID_REGEX);
  if (match?.[1] && PLAN_ID_REGEX.test(match[1])) {
    return match[1];
  }
  return null;
}

export function extractApprovalPlanIdFromUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!SCHEME_PREFIX_REGEX.test(trimmed)) return null;
  const rest = trimmed.replace(SCHEME_PREFIX_REGEX, '');
  const normalizedPath = rest.startsWith('/') ? rest : `/${rest}`;
  return extractApprovalPlanIdFromPath(normalizedPath);
}

export function extractApprovalPlanId(
  data: Record<string, unknown> | undefined | null,
): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  if (typeof data.planId === 'string') {
    const trimmed = data.planId.trim();
    if (PLAN_ID_REGEX.test(trimmed)) {
      return trimmed;
    }
  }

  const fromPath = extractApprovalPlanIdFromPath(data.path);
  if (fromPath) return fromPath;

  const fromUrl = extractApprovalPlanIdFromUrl(data.url);
  if (fromUrl) return fromUrl;

  return null;
}
