import {
  ExchangeMobileAuthorizationCodeBody,
  ExchangeMobileAuthorizationCodeResponse,
  GetCurrentAuthUserResponse,
  LogoutMobileSessionResponse,
} from '@workspace/api-zod';
import { db, usersTable } from '@workspace/db';
import { Router, type IRouter, type Request, type Response } from 'express';
import * as oidc from 'openid-client';

import {
  clearSession,
  createSession,
  deleteSession,
  getIssuerUrl,
  getOidcConfig,
  getSessionId,
  SESSION_COOKIE,
  SESSION_TTL,
  type SessionData,
} from '../lib/auth';

const OIDC_COOKIE_TTL = 10 * 60 * 1000;

const router: IRouter = Router();

function getOrigin(req: Request): string {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host =
    req.headers['x-forwarded-host'] || req.headers['host'] || 'localhost';
  return `${proto}://${host}`;
}

function setSessionCookie(res: Response, sid: string) {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL,
  });
}

function setOidcCookie(res: Response, name: string, value: string) {
  res.cookie(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: OIDC_COOKIE_TTL,
  });
}

function getSafeReturnTo(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//')
  ) {
    return '/';
  }
  return value;
}

const MOBILE_WEB_TOKEN_PARAM = 'session_token';

function getAllowedAppHosts(req: Request): Set<string> {
  const hosts = new Set<string>();
  const add = (value: string | undefined) => {
    if (!value) return;
    for (const part of value.split(',')) {
      const host = part.trim().toLowerCase();
      if (host) hosts.add(host);
    }
  };
  add(process.env.REPLIT_DOMAINS);
  add(process.env.REPLIT_DEV_DOMAIN);
  add(process.env.REPLIT_EXPO_DEV_DOMAIN);
  add(process.env.MOBILE_WEB_ALLOWED_HOSTS);
  add(new URL(getOrigin(req)).host);
  return hosts;
}

/**
 * Accepts an absolute https URL only when its host belongs to this
 * deployment (API origin, Replit domains, or the Expo web dev domain).
 * Used by Expo web, which is served from a different origin than the API
 * and therefore cannot rely on the session cookie.
 */
function getSafeAbsoluteReturnTo(
  req: Request,
  value: unknown,
): string | null {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) {
    return null;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;
  if (!getAllowedAppHosts(req).has(url.host.toLowerCase())) return null;
  url.hash = '';
  return url.href;
}

const MOBILE_WEB_AUTH_ERROR_PARAM = 'auth_error';
const STATE_RETURN_SEPARATOR = '.';

type MobileWebAuthError = 'cancelled' | 'expired' | 'failed';

/**
 * For cross-origin (Expo web) sign-ins, the return URL is also carried in the
 * OIDC `state` parameter so a failed callback can still find its way back to
 * the mobile web origin when the short-lived login cookies are gone.
 * The state value is compared verbatim to the cookie, so this does not weaken
 * CSRF protection; the decoded URL is re-validated against allowed hosts.
 */
function encodeStateWithReturnTo(state: string, returnTo: string): string {
  return `${state}${STATE_RETURN_SEPARATOR}${Buffer.from(returnTo, 'utf8').toString('base64url')}`;
}

function getReturnToFromState(req: Request, state: unknown): string | null {
  if (typeof state !== 'string') return null;
  const idx = state.indexOf(STATE_RETURN_SEPARATOR);
  if (idx < 0) return null;
  let decoded: string;
  try {
    decoded = Buffer.from(state.slice(idx + 1), 'base64url').toString('utf8');
  } catch {
    return null;
  }
  return getSafeAbsoluteReturnTo(req, decoded);
}

function clearOidcCookies(res: Response) {
  res.clearCookie('code_verifier', { path: '/' });
  res.clearCookie('nonce', { path: '/' });
  res.clearCookie('state', { path: '/' });
  res.clearCookie('return_to', { path: '/' });
}

/**
 * Sends a failed sign-in back where it started. Expo web sign-ins return to
 * the mobile web origin with an error flag in the URL fragment; everything
 * else keeps the existing behavior of restarting at /api/login.
 */
function redirectAuthFailure(
  req: Request,
  res: Response,
  reason: MobileWebAuthError,
) {
  const mobileReturnTo =
    getSafeAbsoluteReturnTo(req, req.cookies?.return_to) ??
    getReturnToFromState(req, req.query.state);
  if (!mobileReturnTo) {
    res.redirect('/api/login');
    return;
  }
  clearOidcCookies(res);
  const target = new URL(mobileReturnTo);
  target.hash = new URLSearchParams({
    [MOBILE_WEB_AUTH_ERROR_PARAM]: reason,
  }).toString();
  res.redirect(target.href);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getErrorStatus(
  value: Record<string, unknown>,
): number | string | undefined {
  if (typeof value.status === 'number' || typeof value.status === 'string') {
    return value.status;
  }
  if (
    typeof value.statusCode === 'number' ||
    typeof value.statusCode === 'string'
  ) {
    return value.statusCode;
  }
  return undefined;
}

function getSafeErrorMetadata(error: unknown) {
  if (!isRecord(error)) {
    return { errorName: typeof error };
  }

  const errorStatus = getErrorStatus(error);
  const causeStatus = isRecord(error.cause)
    ? getErrorStatus(error.cause)
    : undefined;

  return {
    errorName: error instanceof Error ? error.name : 'Error',
    errorStatus: errorStatus ?? causeStatus,
  };
}

async function upsertUser(claims: Record<string, unknown>) {
  const userData = {
    id: claims.sub as string,
    email: (claims.email as string) || null,
    firstName: (claims.first_name as string) || null,
    lastName: (claims.last_name as string) || null,
    profileImageUrl: (claims.profile_image_url || claims.picture) as
      | string
      | null,
  };

  const [user] = await db
    .insert(usersTable)
    .values(userData)
    .onConflictDoUpdate({
      target: usersTable.id,
      set: {
        ...userData,
        updatedAt: new Date(),
      },
    })
    .returning();
  return user;
}

router.get('/auth/user', (req: Request, res: Response) => {
  res.json(
    GetCurrentAuthUserResponse.parse({
      user: req.isAuthenticated() ? req.user : null,
    }),
  );
});

router.get('/login', async (req: Request, res: Response) => {
  const config = await getOidcConfig();
  const callbackUrl = `${getOrigin(req)}/api/callback`;

  const returnTo =
    getSafeAbsoluteReturnTo(req, req.query.returnTo) ??
    getSafeReturnTo(req.query.returnTo);

  const randomState = oidc.randomState();
  const state = returnTo.startsWith('/')
    ? randomState
    : encodeStateWithReturnTo(randomState, returnTo);
  const nonce = oidc.randomNonce();
  const codeVerifier = oidc.randomPKCECodeVerifier();
  const codeChallenge = await oidc.calculatePKCECodeChallenge(codeVerifier);

  const redirectTo = oidc.buildAuthorizationUrl(config, {
    redirect_uri: callbackUrl,
    scope: 'openid email profile offline_access',
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'login consent',
    state,
    nonce,
  });

  setOidcCookie(res, 'code_verifier', codeVerifier);
  setOidcCookie(res, 'nonce', nonce);
  setOidcCookie(res, 'state', state);
  setOidcCookie(res, 'return_to', returnTo);

  res.redirect(redirectTo.href);
});

// Query params are not validated because the OIDC provider may include
// parameters not expressed in the schema.
router.get('/callback', async (req: Request, res: Response) => {
  const config = await getOidcConfig();
  const callbackUrl = `${getOrigin(req)}/api/callback`;

  const codeVerifier = req.cookies?.code_verifier;
  const nonce = req.cookies?.nonce;
  const expectedState = req.cookies?.state;

  const providerError = req.query.error;
  if (typeof providerError === 'string' && providerError) {
    redirectAuthFailure(
      req,
      res,
      providerError === 'access_denied' ? 'cancelled' : 'failed',
    );
    return;
  }

  if (!codeVerifier || !expectedState) {
    redirectAuthFailure(req, res, 'expired');
    return;
  }

  const currentUrl = new URL(
    `${callbackUrl}?${new URL(req.url, `http://${req.headers.host}`).searchParams}`,
  );

  let tokens: oidc.TokenEndpointResponse & oidc.TokenEndpointResponseHelpers;
  try {
    tokens = await oidc.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: codeVerifier,
      expectedNonce: nonce,
      expectedState,
      idTokenExpected: true,
    });
  } catch (error) {
    req.log.warn(
      getSafeErrorMetadata(error),
      'OIDC callback token exchange failed',
    );
    redirectAuthFailure(req, res, 'failed');
    return;
  }

  const absoluteReturnTo = getSafeAbsoluteReturnTo(
    req,
    req.cookies?.return_to,
  );
  const returnTo = getSafeReturnTo(req.cookies?.return_to);

  clearOidcCookies(res);

  const claims = tokens.claims();
  if (!claims) {
    if (absoluteReturnTo) {
      const target = new URL(absoluteReturnTo);
      target.hash = new URLSearchParams({
        [MOBILE_WEB_AUTH_ERROR_PARAM]: 'failed',
      }).toString();
      res.redirect(target.href);
      return;
    }
    res.redirect('/api/login');
    return;
  }

  const dbUser = await upsertUser(claims as unknown as Record<string, unknown>);

  const now = Math.floor(Date.now() / 1000);
  const sessionData: SessionData = {
    user: {
      id: dbUser.id,
      email: dbUser.email,
      firstName: dbUser.firstName,
      lastName: dbUser.lastName,
      profileImageUrl: dbUser.profileImageUrl,
    },
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: tokens.expiresIn() ? now + tokens.expiresIn()! : claims.exp,
  };

  const sid = await createSession(sessionData);
  setSessionCookie(res, sid);

  if (absoluteReturnTo) {
    // Cross-origin app (Expo web): hand the session token back in the URL
    // fragment, which browsers never send to servers. The app stores it and
    // uses it as a Bearer token, then strips it from the address bar.
    const target = new URL(absoluteReturnTo);
    target.hash = new URLSearchParams({
      [MOBILE_WEB_TOKEN_PARAM]: sid,
    }).toString();
    res.redirect(target.href);
    return;
  }

  res.redirect(returnTo);
});

const POST_LOGOUT_RETURN_COOKIE = 'post_logout_return_to';

router.get('/logout', async (req: Request, res: Response) => {
  const config = await getOidcConfig();
  const origin = getOrigin(req);

  const sid = getSessionId(req);
  await clearSession(res, sid);

  // Expo web lives on a different origin than the API. Remember where to send
  // the browser in a short-lived cookie and have the identity provider return
  // to this API origin first, so only API-origin URLs are ever registered as
  // post-logout redirects.
  const absoluteReturnTo = getSafeAbsoluteReturnTo(req, req.query.returnTo);
  let postLogoutRedirectUrl: string;
  if (absoluteReturnTo) {
    setOidcCookie(res, POST_LOGOUT_RETURN_COOKIE, absoluteReturnTo);
    postLogoutRedirectUrl = `${origin}/api/logout/complete`;
  } else {
    const returnTo = getSafeReturnTo(req.query.returnTo);
    postLogoutRedirectUrl = new URL(returnTo, `${origin}/`).href;
  }

  const endSessionUrl = oidc.buildEndSessionUrl(config, {
    client_id: process.env.REPL_ID!,
    post_logout_redirect_uri: postLogoutRedirectUrl,
  });

  res.redirect(endSessionUrl.href);
});

router.get('/logout/complete', (req: Request, res: Response) => {
  const target = getSafeAbsoluteReturnTo(
    req,
    req.cookies?.[POST_LOGOUT_RETURN_COOKIE],
  );
  res.clearCookie(POST_LOGOUT_RETURN_COOKIE, { path: '/' });
  // Defensive: make sure no API-origin session cookie survives sign-out.
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.redirect(target ?? '/');
});

router.post(
  '/mobile-auth/token-exchange',
  async (req: Request, res: Response) => {
    const parsed = ExchangeMobileAuthorizationCodeBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Missing or invalid required parameters' });
      return;
    }

    const { code, code_verifier, redirect_uri, state, nonce } = parsed.data;

    try {
      const config = await getOidcConfig();

      const callbackUrl = new URL(redirect_uri);
      callbackUrl.searchParams.set('code', code);
      callbackUrl.searchParams.set('state', state);
      callbackUrl.searchParams.set('iss', getIssuerUrl());

      const tokens = await oidc.authorizationCodeGrant(config, callbackUrl, {
        pkceCodeVerifier: code_verifier,
        expectedNonce: nonce ?? undefined,
        expectedState: state,
        idTokenExpected: true,
      });

      const claims = tokens.claims();
      if (!claims) {
        res.status(401).json({ error: 'No claims in ID token' });
        return;
      }

      const dbUser = await upsertUser(
        claims as unknown as Record<string, unknown>,
      );

      const now = Math.floor(Date.now() / 1000);
      const sessionData: SessionData = {
        user: {
          id: dbUser.id,
          email: dbUser.email,
          firstName: dbUser.firstName,
          lastName: dbUser.lastName,
          profileImageUrl: dbUser.profileImageUrl,
        },
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: tokens.expiresIn() ? now + tokens.expiresIn()! : claims.exp,
      };

      const sid = await createSession(sessionData);
      res.json(ExchangeMobileAuthorizationCodeResponse.parse({ token: sid }));
    } catch (err) {
      req.log.error(getSafeErrorMetadata(err), 'Mobile token exchange error');
      res.status(500).json({ error: 'Token exchange failed' });
    }
  },
);

router.post('/mobile-auth/logout', async (req: Request, res: Response) => {
  const sid = getSessionId(req);
  if (sid) {
    await deleteSession(sid);
  }
  res.json(LogoutMobileSessionResponse.parse({ success: true }));
});

export default router;
