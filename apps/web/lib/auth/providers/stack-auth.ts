/**
 * Stack Auth Provider Implementation
 */

import "server-only"
import { stackServerApp } from "@/stack/server"
import type { AuthProvider, User, Session } from "../types"

function toUser(user: {
  id: string
  primaryEmail: string | null
  displayName: string | null
  profileImageUrl: string | null
  primaryEmailVerified?: boolean
  signedUpAt?: Date
}): User {
  return {
    id: user.id,
    email: user.primaryEmail || "",
    name: user.displayName || undefined,
    avatar: user.profileImageUrl || undefined,
    emailVerified: user.primaryEmailVerified,
    createdAt: user.signedUpAt,
  }
}

export const stackAuthProvider: AuthProvider = {
  provider: "stack",

  async getSession(): Promise<Session | null> {
    const user = await stackServerApp.getUser()
    if (!user) return null

    return {
      user: toUser(user),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const user = await stackServerApp.getUser()
    if (!user) return null
    return toUser(user)
  },

  async signUp(email: string, password: string, name?: string): Promise<User> {
    const user = await stackServerApp.createUser({
      primaryEmail: email,
      primaryEmailAuthEnabled: true,
      password,
      displayName: name,
    })
    return toUser(user)
  },

  async signIn(_email: string, _password: string): Promise<Session> {
    // Stack Auth sign in is handled client-side via <SignIn /> / useStackApp().
    throw new Error("Use Stack Auth client-side sign in instead")
  },

  async signOut(): Promise<void> {
    // Stack Auth sign out is handled client-side via user.signOut().
    const user = await stackServerApp.getUser()
    await user?.signOut()
  },

  async getUserById(userId: string): Promise<User | null> {
    try {
      const user = await stackServerApp.getUser(userId)
      if (!user) return null
      return toUser(user)
    } catch {
      return null
    }
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const user = await stackServerApp.getUser(userId)
    if (!user) throw new Error("User not found")

    await user.update({
      displayName: updates.name,
    })

    return toUser(user)
  },

  async deleteUser(userId: string): Promise<void> {
    const user = await stackServerApp.getUser(userId)
    await user?.delete()
  },
}
