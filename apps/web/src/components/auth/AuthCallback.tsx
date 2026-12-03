import { useEffect, useState } from 'react';
import { handleAuthCallback, loginWithRedirect } from '../../lib/auth';

export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    let mounted = true;
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const oauthDesc = params.get('error_description') || '';

    if (oauthError) {
      const isVerify =
        oauthError === 'access_denied' && /verify your email/i.test(oauthDesc);
      setNeedsVerification(isVerify);
      setError(oauthDesc || 'Authentication could not complete.');
      return;
    }

    handleAuthCallback()
      .then((returnTo) => {
        if (mounted) {
          window.location.replace(returnTo);
        }
      })
      .catch((err) => {
        if (mounted) {
          const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
          setNeedsVerification(/verify your email/i.test(msg));
          setError(msg);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (needsVerification) {
    return (
      <div className="max-w-lg mx-auto border border-rule bg-surface p-8 sm:p-10 text-center space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold">
          [ EMAIL VERIFICATION REQUIRED ]
        </p>
        <h2 className="text-2xl font-black text-ink">Please verify your email address</h2>
        <p className="text-sm text-[#4f4d47] leading-relaxed">
          We have sent a verification link to your inbox. Kindly open that email and click the
          verification link first — once verified, click below to sign in to your account.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => loginWithRedirect({ returnTo: '/account/', screenHint: 'login' })}
            className="pill-btn pill-btn--orange cursor-pointer"
          >
            <span>I&apos;ve Verified My Email — Sign In →</span>
          </button>
          <a href="/" className="pill-btn">
            <span>Return Home</span>
          </a>
        </div>
      </div>
    );
  }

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
