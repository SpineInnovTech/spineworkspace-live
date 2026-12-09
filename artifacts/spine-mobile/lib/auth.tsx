import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export const AUTH_TOKEN_KEY = 'auth_session_token';
const ISSUER_URL =
  process.env.EXPO_PUBLIC_ISSUER_URL ?? 'https://replit.com/oidc';

export interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

let webMemoryToken: string | null = null;

export async function getStoredAuthToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.sessionStorage.getItem(AUTH_TOKEN_KEY) ?? webMemoryToken;
    } catch {
      return webMemoryToken;
    }
  }
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

async function setStoredAuthToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryToken = token;
    try {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch {
      // fallback to memory token
    }
    return;
  }
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

async function clearStoredAuthToken(): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryToken = null;
    try {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    return;
  }
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}

const WEB_TOKEN_FRAGMENT_PARAM = 'session_token';
const WEB_AUTH_ERROR_FRAGMENT_PARAM = 'auth_error';

const WEB_AUTH_ERROR_MESSAGES: Record<string, string> = {
  cancelled: 'Sign-in was cancelled. Tap sign in to try again.',
  expired: 'Your sign-in session timed out. Tap sign in to try again.',
  failed: 'Sign-in could not be completed. Please try again.',
};

let pendingWebAuthError: string | null = null;

/**
 * After web sign-in, the API redirects back to this origin with either the
 * session token or an `auth_error` code in the URL fragment. Store the token
 * (or remember the error for the sign-in screen) and strip both from the
 * address bar so they are not kept in history or shared by copy/paste.
 */
function consumeWebTokenFromUrl(): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const hash = window.location.hash;
  if (
    !hash ||
    (!hash.includes(WEB_TOKEN_FRAGMENT_PARAM) &&
      !hash.includes(WEB_AUTH_ERROR_FRAGMENT_PARAM))
  ) {
    return;
  }
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const token = params.get(WEB_TOKEN_FRAGMENT_PARAM);
  const authError = params.get(WEB_AUTH_ERROR_FRAGMENT_PARAM);
  if (!token && authError === null) return;
  if (token) {
    webMemoryToken = token;
    pendingWebAuthError = null;
    try {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch {
      // fallback to memory token
    }
  } else if (authError !== null) {
    pendingWebAuthError =
      WEB_AUTH_ERROR_MESSAGES[authError] ?? WEB_AUTH_ERROR_MESSAGES.failed;
  }
  params.delete(WEB_TOKEN_FRAGMENT_PARAM);
  params.delete(WEB_AUTH_ERROR_FRAGMENT_PARAM);
  const rest = params.toString();
  const cleanUrl =
    window.location.pathname + window.location.search + (rest ? `#${rest}` : '');
  try {
    window.history.replaceState(window.history.state, '', cleanUrl);
  } catch {
    // ignore history errors
  }
}

function takePendingWebAuthError(): string | null {
  const message = pendingWebAuthError;
  pendingWebAuthError = null;
  return message;
}

consumeWebTokenFromUrl();

export function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_DOMAIN) {
    return `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

function getClientId(): string {
  return process.env.EXPO_PUBLIC_REPL_ID || '';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const discovery = AuthSession.useAutoDiscovery(ISSUER_URL);
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'spine-mobile' });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: getClientId(),
      scopes: ['openid', 'email', 'profile', 'offline_access'],
      redirectUri,
      prompt: AuthSession.Prompt.Login,
    },
    discovery,
  );

  const fetchUser = useCallback(async () => {
    try {
      consumeWebTokenFromUrl();
      const webAuthError = takePendingWebAuthError();
      if (webAuthError) {
        setError(webAuthError);
      }
      const apiBase = getApiBaseUrl();
      if (!apiBase) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const token = await getStoredAuthToken();
      if (!token && Platform.OS !== 'web') {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${apiBase}/api/auth/user`, {
        headers,
        credentials: Platform.OS === 'web' ? 'include' : 'omit',
      });
      if (!res.ok) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const data = await res.json();
      if (data?.user) {
        setUser(data.user);
        setError(null);
      } else {
        if (token) {
          await clearStoredAuthToken();
        }
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (response?.type !== 'success' || !request?.codeVerifier) return;

    const { code, state } = response.params;

    (async () => {
      try {
        setIsLoading(true);
        setError(null);
        const apiBase = getApiBaseUrl();
        if (!apiBase) {
          setError('Service endpoint is not configured.');
          setIsLoading(false);
          return;
        }

        const exchangeRes = await fetch(
          `${apiBase}/api/mobile-auth/token-exchange`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              code,
              code_verifier: request.codeVerifier,
              redirect_uri: redirectUri,
              state,
              nonce: (request as { nonce?: string }).nonce,
            }),
          },
        );

        if (!exchangeRes.ok) {
          setError('Sign-in verification failed. Please try again.');
          setIsLoading(false);
          return;
        }

        const data = await exchangeRes.json();
        if (data?.token) {
          await setStoredAuthToken(data.token);
          await fetchUser();
        } else {
          setError('Session token was not issued.');
          setIsLoading(false);
        }
      } catch {
        setError('Unable to complete sign-in. Check your connection and retry.');
        setIsLoading(false);
      }
    })();
  }, [response, request, redirectUri, fetchUser]);

  const login = useCallback(async () => {
    setError(null);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const apiBase = getApiBaseUrl();
      if (apiBase) {
        // Expo web runs on a different origin than the API, so send the full
        // URL of this page; the API returns here with a session token.
        const current = new URL(window.location.href);
        current.hash = '';
        const returnTo = encodeURIComponent(current.href);
        window.location.assign(`${apiBase}/api/login?returnTo=${returnTo}`);
        return;
      }
    }

    try {
      await promptAsync();
    } catch {
      setError('Unable to open the sign-in flow.');
    }
  }, [promptAsync]);

  const logout = useCallback(async () => {
    const apiBase = getApiBaseUrl();
    try {
      const token = await getStoredAuthToken();
      if (token && apiBase) {
        await fetch(`${apiBase}/api/mobile-auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // clear local session regardless of network failure
    } finally {
      await clearStoredAuthToken();
      setUser(null);
    }

    if (Platform.OS === 'web' && typeof window !== 'undefined' && apiBase) {
      // Web sign-in also created an API-origin session cookie and an identity
      // provider session. Navigate through the API logout so it clears that
      // cookie and ends the provider session, then returns to this page.
      const current = new URL(window.location.href);
      current.hash = '';
      const returnTo = encodeURIComponent(current.href);
      window.location.assign(`${apiBase}/api/logout?returnTo=${returnTo}`);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        error,
        login,
        logout,
        refreshUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
