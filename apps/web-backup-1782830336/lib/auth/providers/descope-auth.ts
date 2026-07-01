/**
 * Descope Auth Provider Implementation
 */

import "server-only"
import { createSdk, session } from "@descope/nextjs-sdk/server"
import type { AuthProvider, User, Session } from "../types"

function getSdk() {
  return createSdk({
    projectId: process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID,
    managementKey: process.env.DESCOPE_MANAGEMENT_KEY,
  })
}

function toUser(user: {
  userId: string
  email?: string
  name?: string
  picture?: string
  verifiedEmail?: boolean
  createdTime: number
}): User {
  return {
    id: user.userId,
    email: user.email || "",
    name: user.name || undefined,
    avatar: user.picture || undefined,
    emailVerified: user.verifiedEmail,
    createdAt: new Date(user.createdTime * 1000),
  }
}

export const descopeAuthProvider: AuthProvider = {
  provider: "descope",

  async getSession(): Promise<Session | null> {
    const authInfo = await session()
    if (!authInfo?.token.sub) return null

    const sdk = getSdk()
    const { data: user } = await sdk.management.user.loadByUserId(authInfo.token.sub)
    if (!user) return null

    return {
      user: toUser(user),
      expiresAt: new Date((authInfo.token.exp || 0) * 1000),
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const authInfo = await session()
    if (!authInfo?.token.sub) return null
    return descopeAuthProvider.getUserById(authInfo.token.sub)
  },

  async signUp(email: string, _password: string, name?: string): Promise<User> {
    // Descope sign up is handled client-side via <SignUpFlow />. This is a
    // server-side helper for API-based provisioning (no password auth — the
    // user completes verification through their own flow).
    const sdk = getSdk()
    const { data: user, error } = await sdk.management.user.create(email, {
      email,
      displayName: name,
      verifiedEmail: false,
    })
    if (error || !user) throw new Error(error?.errorMessage || "Failed to create user")
    return toUser(user)
  },

  async signIn(_email: string, _password: string): Promise<Session> {
    // Descope sign in is handled client-side via <SignInFlow />.
    throw new Error("Use Descope client-side sign in instead")
  },

  async signOut(): Promise<void> {
    // Descope sign out is handled client-side via useDescope().logout().
  },

  async getUserById(userId: string): Promise<User | null> {
    try {
      const sdk = getSdk()
      const { data: user } = await sdk.management.user.loadByUserId(userId)
      if (!user) return null
      return toUser(user)
    } catch {
      return null
    }
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const sdk = getSdk()
    const { data: user, error } = await sdk.management.user.update(userId, {
      displayName: updates.name,
    })
    if (error || !user) throw new Error(error?.errorMessage || "User not found")
    return toUser(user)
  },

  async deleteUser(userId: string): Promise<void> {
    const sdk = getSdk()
    await sdk.management.user.deleteByUserId(userId)
  },
}
