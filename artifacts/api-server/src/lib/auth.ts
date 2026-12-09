import crypto from 'crypto';
import type { AuthUser } from '@workspace/api-zod';
import { db, sessionsTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { type Request, type Response } from 'express';
import * as client from 'openid-client';

export function getIssuerUrl(): string {
  return process.env.ISSUER_URL ?? 'https://replit.com/oidc';
}

export const ISSUER_URL = getIssuerUrl();
export const SESSION_COOKIE = 'sid';
export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;

export interface SessionData {
  user: AuthUser;
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
}

let oidcConfig: client.Configuration | null = null;
let oidcConfigKey: string | null = null;

export function resetOidcConfig(): void {
  oidcConfig = null;
  oidcConfigKey = null;
}

export async function getOidcConfig(): Promise<client.Configuration> {
  const issuerUrl = getIssuerUrl();
  const clientId = process.env.REPL_ID!;
  const key = `${issuerUrl}::${clientId}`;
  if (!oidcConfig || oidcConfigKey !== key) {
    const isTestLoopback =
      process.env.NODE_ENV === 'test' &&
      (issuerUrl.startsWith('http://127.0.0.1') ||
        issuerUrl.startsWith('http://localhost'));
    oidcConfig = await client.discovery(
      new URL(issuerUrl),
      clientId,
      undefined,
      undefined,
      isTestLoopback ? { execute: [client.allowInsecureRequests] } : undefined,
    );
    oidcConfigKey = key;
  }
  return oidcConfig;
}

export async function createSession(data: SessionData): Promise<string> {
  const sid = crypto.randomBytes(32).toString('hex');
  await db.insert(sessionsTable).values({
    sid,
    sess: data as unknown as Record<string, unknown>,
    expire: new Date(Date.now() + SESSION_TTL),
  });
  return sid;
}

export async function getSession(sid: string): Promise<SessionData | null> {
  const [row] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sid, sid));

  if (!row || row.expire < new Date()) {
    if (row) await deleteSession(sid);
    return null;
  }

  return row.sess as unknown as SessionData;
}

export async function updateSession(
  sid: string,
  data: SessionData,
): Promise<void> {
  await db
    .update(sessionsTable)
    .set({
      sess: data as unknown as Record<string, unknown>,
      expire: new Date(Date.now() + SESSION_TTL),
    })
    .where(eq(sessionsTable.sid, sid));
}

export async function deleteSession(sid: string): Promise<void> {
  await db.delete(sessionsTable).where(eq(sessionsTable.sid, sid));
}

export async function clearSession(res: Response, sid?: string): Promise<void> {
  if (sid) await deleteSession(sid);
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

export function getSessionId(req: Request): string | undefined {
  const authHeader = req.headers['authorization'];
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return req.cookies?.[SESSION_COOKIE];
}
