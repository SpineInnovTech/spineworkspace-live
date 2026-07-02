import { AuthRouter } from '@integratewise/integration-manager';

export async function verifyMcpToken(token: string): Promise<{ verified: boolean; tenantId?: string }> {
  if (!token) return { verified: false };
  return AuthRouter.resolveProvider('jwt', token);
}
