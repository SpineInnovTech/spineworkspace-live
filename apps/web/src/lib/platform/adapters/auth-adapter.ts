import type { AuthAdapter } from '../request-types';

let session = { id: 'session-customer-zero', accessToken: 'mock-access-token', email: 'customer-zero@integratewise.ai' };

export const authAdapter: AuthAdapter = {
  async getSession() { return session ? { ...session } : null; },
  async signIn() { session = { ...session, id: `session-${Date.now()}` }; },
  async signInWithProvider(_provider: string) { session = { ...session, id: `session-${Date.now()}` }; },
  async signOut() { session = { id: 'session-customer-zero', accessToken: 'mock-access-token', email: 'customer-zero@integratewise.ai' }; },
};
