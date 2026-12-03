import { useEffect, useState } from 'react';
import type { User } from '@auth0/auth0-spa-js';
import { getAuthState, loginWithRedirect } from '../../lib/auth';

export default function AuthNavButton() {
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    const sync = () => {
      getAuthState().then((state) => {
        if (!active) return;
        setConfigured(state.configured);
        setUser(state.user);
        setReady(true);
      });
    };
    sync();
    document.addEventListener('astro:page-load', sync);
    return () => {
      active = false;
      document.removeEventListener('astro:page-load', sync);
    };
  }, []);

  if (!ready || !configured) {
    return null;
  }

  if (user) {
    const label = user.given_name || user.name?.split(' ')[0] || 'Account';
    return (
      <a
        href="/account/"
        className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] px-3.5 py-2 rounded-full border border-current/25 hover:border-orange hover:text-orange transition-colors whitespace-nowrap"
        title={user.email ?? 'My Account'}
      >
        {label}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => loginWithRedirect({ returnTo: window.location.pathname || '/account/' })}
      className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] px-3.5 py-2 rounded-full border border-current/25 hover:border-orange hover:text-orange transition-colors whitespace-nowrap cursor-pointer bg-transparent"
    >
      Sign In
    </button>
  );
}
