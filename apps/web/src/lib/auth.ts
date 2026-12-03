import { createAuth0Client } from '@auth0/auth0-spa-js';
import type { Auth0Client, User } from '@auth0/auth0-spa-js';

export type AccountSegment = 'PRINT_PARTNER' | 'CORPORATE_USER' | 'CUSTOMER';

export interface LocalUserProfile {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  accountSegment: AccountSegment;
  whatsappNumber: string | null;
  alternatePhone: string | null;
  needsGstInvoice: boolean;
  gstin: string | null;
  companyName: string | null;
  deliveryAddress: string | null;
  deliveryPincode: string | null;
  deliveryCity: string | null;
  deliveryState: string | null;
  emailVerified: boolean;
  whatsappVerified: boolean;
  superCoins: number;
  createdAt: string;
}

const LOCAL_TOKEN_KEY = 'shree_auth_token';
const LOCAL_USER_KEY = 'shree_auth_user';
const DELIVERY_PINCODE_KEY = 'shree_delivery_location';

export interface SavedDeliveryLocation {
  pincode: string;
  city: string;
  state: string;
  etaDays?: string;
}

let clientPromise: Promise<Auth0Client | null> | null = null;

function getAuth0Config() {
  const env = (
    import.meta as ImportMeta & {
      env: {
        PUBLIC_AUTH0_DOMAIN?: string;
        PUBLIC_AUTH0_CLIENT_ID?: string;
        PUBLIC_AUTH0_AUDIENCE?: string;
      };
    }
  ).env;

  const domain = env.PUBLIC_AUTH0_DOMAIN?.trim() ?? '';
  const clientId = env.PUBLIC_AUTH0_CLIENT_ID?.trim() ?? '';
  const audience = env.PUBLIC_AUTH0_AUDIENCE?.trim() ?? '';

  if (!domain || !clientId) return null;
  return { domain, clientId, audience };
}

export function isAuthConfigured(): boolean {
  return true;
}

export function getSavedDeliveryLocation(): SavedDeliveryLocation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DELIVERY_PINCODE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDeliveryLocation;
    return parsed?.pincode ? parsed : null;
  } catch {
    return null;
  }
}

export function setSavedDeliveryLocation(loc: SavedDeliveryLocation | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!loc) {
      window.localStorage.removeItem(DELIVERY_PINCODE_KEY);
    } else {
      window.localStorage.setItem(DELIVERY_PINCODE_KEY, JSON.stringify(loc));
    }
    window.dispatchEvent(new CustomEvent('shree:delivery-change', { detail: loc }));
  } catch {
    // Ignore storage quota errors
  }
}

export function setLocalSession(
  token: string,
  user: LocalUserProfile,
  rememberMe = true,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_TOKEN_KEY);
    window.localStorage.removeItem(LOCAL_USER_KEY);
    window.sessionStorage.removeItem(LOCAL_TOKEN_KEY);
    window.sessionStorage.removeItem(LOCAL_USER_KEY);

    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem(LOCAL_TOKEN_KEY, token);
    storage.setItem(LOCAL_USER_KEY, JSON.stringify(user));

    if (user.deliveryPincode && user.deliveryCity && user.deliveryState) {
      setSavedDeliveryLocation({
        pincode: user.deliveryPincode,
        city: user.deliveryCity,
        state: user.deliveryState,
      });
    }
    window.dispatchEvent(new CustomEvent('shree:auth-change'));
  } catch {
    // Ignore storage errors
  }
}

export function clearLocalSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_TOKEN_KEY);
    window.localStorage.removeItem(LOCAL_USER_KEY);
    window.sessionStorage.removeItem(LOCAL_TOKEN_KEY);
    window.sessionStorage.removeItem(LOCAL_USER_KEY);
    window.dispatchEvent(new CustomEvent('shree:auth-change'));
  } catch {
    // Ignore storage errors
  }
}

export function getLocalSession(): {
  token: string | null;
  user: LocalUserProfile | null;
} {
  if (typeof window === 'undefined') return { token: null, user: null };
  try {
    const token =
      window.localStorage.getItem(LOCAL_TOKEN_KEY) ||
      window.sessionStorage.getItem(LOCAL_TOKEN_KEY);
    const userRaw =
      window.localStorage.getItem(LOCAL_USER_KEY) ||
      window.sessionStorage.getItem(LOCAL_USER_KEY);
    if (!token || !userRaw) return { token: null, user: null };
    const user = JSON.parse(userRaw) as LocalUserProfile;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export async function getAuth0Client(): Promise<Auth0Client | null> {
  if (typeof window === 'undefined') return null;
  const config = getAuth0Config();
  if (!config) return null;

  if (!clientPromise) {
    clientPromise = createAuth0Client({
      domain: config.domain,
      clientId: config.clientId,
      authorizationParams: {
        redirect_uri: `${window.location.origin}/callback/`,
        ...(config.audience ? { audience: config.audience } : {}),
      },
      cacheLocation: 'localstorage',
      useRefreshTokens: true,
    });
  }

  return clientPromise;
}

export async function getAuthState(): Promise<{
  configured: boolean;
  isAuthenticated: boolean;
  user: User | null;
  localUser: LocalUserProfile | null;
}> {
  const local = getLocalSession();
  if (local.token && local.user) {
    const compatUser: User = {
      sub: local.user.id,
      name: local.user.name || local.user.phone || 'Customer',
      given_name: local.user.name?.split(' ')[0] || 'Account',
      email: local.user.email,
      email_verified: local.user.emailVerified,
    };
    return {
      configured: true,
      isAuthenticated: true,
      user: compatUser,
      localUser: local.user,
    };
  }

  const client = await getAuth0Client();
  if (!client) {
    return { configured: true, isAuthenticated: false, user: null, localUser: null };
  }

  try {
    const isAuthenticated = await client.isAuthenticated();
    const user = isAuthenticated ? ((await client.getUser()) ?? null) : null;
    return { configured: true, isAuthenticated, user, localUser: null };
  } catch {
    return { configured: true, isAuthenticated: false, user: null, localUser: null };
  }
}

export async function loginWithRedirect(options?: {
  returnTo?: string;
  screenHint?: 'login' | 'signup';
}): Promise<void> {
  if (typeof window === 'undefined') return;
  const targetPath = options?.screenHint === 'signup' ? '/signup/' : '/login/';
  const returnTo = options?.returnTo || '/account/';
  window.location.href = `${targetPath}?returnTo=${encodeURIComponent(returnTo)}`;
}

export async function logoutFromApp(): Promise<void> {
  const local = getLocalSession();
  clearLocalSession();

  const client = await getAuth0Client();
  if (client && !local.token) {
    try {
      const isAuth0 = await client.isAuthenticated();
      if (isAuth0) {
        await client.logout({
          logoutParams: {
            returnTo: window.location.origin,
          },
        });
        return;
      }
    } catch {
      // Fallback to local redirect
    }
  }

  if (typeof window !== 'undefined') {
    window.location.href = '/';
  }
}

export async function handleAuthCallback(): Promise<string> {
  const client = await getAuth0Client();
  if (!client) {
    throw new Error('Auth0 is not configured.');
  }
  const result = await client.handleRedirectCallback();
  const returnTo = (result.appState as { returnTo?: string } | undefined)?.returnTo;
  return returnTo && returnTo.startsWith('/') ? returnTo : '/account/';
}

export async function getAccessToken(): Promise<string | null> {
  const local = getLocalSession();
  if (local.token) return local.token;

  const client = await getAuth0Client();
  if (!client) return null;

  try {
    const isAuthenticated = await client.isAuthenticated();
    if (!isAuthenticated) return null;
    return (await client.getTokenSilently()) ?? null;
  } catch {
    return null;
  }
}
