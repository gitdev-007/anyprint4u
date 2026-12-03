import { useEffect, useState } from 'react';
import { handleAuthCallback } from '../../lib/auth';

export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    handleAuthCallback()
      .then((returnTo) => {
        if (mounted) {
          window.location.replace(returnTo);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unable to complete sign-in.');
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return (
      <div className="max-w-lg mx-auto border border-rule bg-surface p-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold mb-3">
          [ SIGN-IN ERROR ]
        </p>
        <h2 className="text-2xl font-black text-ink mb-3">Authentication could not complete</h2>
        <p className="text-sm text-muted mb-6">{error}</p>
        <a href="/account/" className="pill-btn pill-btn--dark">
          <span>Back to Account</span>
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto border border-rule bg-surface p-10 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold mb-3">
        [ AUTHENTICATING ]
      </p>
      <h2 className="text-2xl font-black text-ink mb-2">Completing secure sign-in…</h2>
      <p className="text-sm text-muted">Verifying your Auth0 session and redirecting you now.</p>
    </div>
  );
}
