import { createAuth0Client } from '@auth0/auth0-spa-js';
import type { Auth0Client, User } from '@auth0/auth0-spa-js';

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
  return getAuth0Config() !== null;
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
}> {
  const client = await getAuth0Client();
  if (!client) {
    return { configured: false, isAuthenticated: false, user: null };
  }

  try {
    const isAuthenticated = await client.isAuthenticated();
    const user = isAuthenticated ? ((await client.getUser()) ?? null) : null;
    return { configured: true, isAuthenticated, user };
  } catch {
    return { configured: true, isAuthenticated: false, user: null };
  }
}

export async function loginWithRedirect(options?: {
  returnTo?: string;
  screenHint?: 'login' | 'signup';
}): Promise<void> {
  const client = await getAuth0Client();
  if (!client) return;

  await client.loginWithRedirect({
    appState: { returnTo: options?.returnTo || '/account/' },
    authorizationParams: {
      ...(options?.screenHint ? { screen_hint: options.screenHint } : {}),
    },
  });
}

export async function logoutFromApp(): Promise<void> {
  const client = await getAuth0Client();
  if (!client) return;

  await client.logout({
    logoutParams: {
      returnTo: window.location.origin,
    },
  });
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
