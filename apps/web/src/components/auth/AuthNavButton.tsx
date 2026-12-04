import { useEffect, useState } from 'react';
import type { User } from '@auth0/auth0-spa-js';
import { getAuthState, type LocalUserProfile } from '../../lib/auth';

export default function AuthNavButton() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [localUser, setLocalUser] = useState<LocalUserProfile | null>(null);

  useEffect(() => {
    let active = true;
    const sync = () => {
      getAuthState().then((state) => {
        if (!active) return;
        setUser(state.user);
        setLocalUser(state.localUser);
        setReady(true);
      });
    };
    sync();
    document.addEventListener('astro:page-load', sync);
    window.addEventListener('shree:auth-change', sync);
    return () => {
      active = false;
      document.removeEventListener('astro:page-load', sync);
      window.removeEventListener('shree:auth-change', sync);
    };
  }, []);

  if (!ready) {
    return (
      <a
        href="/login/"
        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-rule text-ink/80 hover:border-orange hover:text-orange transition-colors whitespace-nowrap"
      >
        Login
      </a>
    );
  }

  if (user || localUser) {
    const label =
      localUser?.name?.split(' ')[0] ||
      user?.given_name ||
      user?.name?.split(' ')[0] ||
      'Account';
    const coins = localUser?.superCoins ?? 0;

    return (
      <a
        href="/account/"
        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-ink text-white hover:bg-orange transition-colors whitespace-nowrap"
        title={localUser?.email || user?.email || 'My Account'}
      >
        <span>{label}</span>
        {coins > 0 && (
          <span className="px-1.5 py-0.5 rounded bg-orange text-white text-[10px] font-black">
            {coins}★
          </span>
        )}
      </a>
    );
  }

  return (
    <a
      href="/login/"
      className="text-xs font-semibold px-3.5 py-1.5 rounded-lg border border-rule text-ink hover:border-orange hover:text-orange transition-colors whitespace-nowrap"
    >
      Login
    </a>
  );
}
