import { Env } from '../bindings.js';
import { AuthRouter } from '@integratewise/integration-manager';

export async function verifyGatewayJwt(jwt: string, env: Env): Promise<{ verified: boolean; tenantId?: string }> {
  if (!jwt) return { verified: false };
  return AuthRouter.resolveProvider('jwt', jwt);
}
