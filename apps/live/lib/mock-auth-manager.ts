/**
 * Mock Auth Manager — Development-only authentication
 * 
 * Provides fake auth state for UI development and testing
 * without requiring real Supabase credentials or API gateway
 */

import type { AuthUser, AuthSession, AuthEvent } from './auth-manager'

export const MOCK_USER: AuthUser = {
  id: 'user_dev_123',
  email: 'dev@integratewise.ai',
  name: 'Dev User',
  createdAt: new Date().toISOString(),
}

export const MOCK_SESSION: AuthSession = {
  user: MOCK_USER,
  accessToken: 'mock_token_' + Math.random().toString(36).substring(7),
  refreshToken: 'mock_refresh_token',
  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
}

type AuthEventListener = (event: AuthEvent, session: AuthSession | null) => void

export class MockAuthManager {
  private listeners: AuthEventListener[] = []
  private session: AuthSession | null = MOCK_SESSION

  async getSession(): Promise<AuthSession | null> {
    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100))
    return this.session
  }

  async signIn(_email: string, _password: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500))
    this.session = MOCK_SESSION
    this.notifyListeners('SIGNED_IN', this.session)
  }

  async signInWithCredentials(_email: string, _password: string): Promise<void> {
    return this.signIn(_email, _password)
  }

  async signUp(_email: string, _password: string, _name?: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500))
    this.session = MOCK_SESSION
    this.notifyListeners('SIGNED_IN', this.session)
  }

  async signOut(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    this.session = null
    this.notifyListeners('SIGNED_OUT', null)
  }

  onAuthStateChange(callback: AuthEventListener): () => void {
    this.listeners.push(callback)
    // Call immediately with current state
    callback(this.session ? 'SIGNED_IN' : 'SIGNED_OUT', this.session)
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback)
    }
  }

  private notifyListeners(event: AuthEvent, session: AuthSession | null): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event, session)
      } catch (err) {
        console.error('[MockAuthManager] Listener error:', err)
      }
    })
  }
}

export const mockAuthManager = new MockAuthManager()
