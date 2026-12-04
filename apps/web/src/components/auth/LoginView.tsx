import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { setLocalSession } from '../../lib/auth';
import { loginWithMobile } from '../../lib/authApi';

export default function LoginView() {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const digits = mobile.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const { token, user } = await loginWithMobile({
        mobile: digits,
        password,
        rememberMe,
      });
      setLocalSession(token, user, rememberMe);

      const params = new URLSearchParams(window.location.search);
      const returnTo = params.get('returnTo');
      window.location.href = returnTo && returnTo.startsWith('/') ? returnTo : '/account/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col font-sans">
      {/* Minimal Centered Logo Header */}
      <header className="w-full bg-white border-b border-rule py-4 px-6 flex justify-center">
        <a href="/" className="flex flex-col items-center group">
          <div className="text-2xl font-black tracking-tight leading-none">
            <span className="text-ink">SHREE</span>
            <span className="text-orange">91</span>
          </div>
          <span className="text-[11px] font-medium text-muted mt-1">
            Jaipur&apos;s Affordable Printing &amp; Gifting Solution
          </span>
        </a>
      </header>

      {/* Main Split Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-rule overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 bg-gradient-to-br bg-ink text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-orange/15 blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-orange" />
                <span>SHREE COINS LOYALTY ENABLED</span>
              </div>

              <div>
                <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                  Welcome Back to SHREE91
                </h1>
                <p className="text-ivory/80 text-sm mt-3 leading-relaxed">
                  Manage your print orders, download GST invoices, track express dispatches, and
                  redeem Super Coins on every custom print run.
                </p>
              </div>

              <div className="space-y-4 pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 text-orange" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Fast Pan-India Dispatch</div>
                    <div className="text-xs text-ivory/75">
                      1–2 day express delivery in Jaipur &amp; 2–4 days nationwide.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">100% Quality &amp; Proof Assurance</div>
                    <div className="text-xs text-ivory/75">
                      Pre-press artwork check before every offset or digital run.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-orange" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Partner &amp; Corporate Pricing</div>
                    <div className="text-xs text-ivory/75">
                      Unlock wholesale tiers &amp; instant GST billing in your dashboard.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-8 mt-8 border-t border-white/15 text-xs text-ivory/80 flex items-center justify-between">
              <span>Trusted by 10,000+ businesses</span>
              <span className="font-bold text-white">★ 4.9/5 Rating</span>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-ink tracking-tight">
                  Sign In to Your Account
                </h2>
                <p className="text-sm text-muted mt-1">
                  Enter your registered 10-digit mobile number and password.
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 flex items-center gap-1.5 text-muted text-sm font-semibold border-r border-rule pr-2.5">
                      <Phone className="w-4 h-4 text-orange" />
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number"
                      className="w-full pl-20 pr-4 py-3 rounded-xl border border-rule text-ink text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange/25 focus:border-orange"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                    Password *
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-muted absolute left-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-rule text-ink text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange/25 focus:border-orange"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 text-muted hover:text-ink/80 p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-sm text-muted cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-rule text-orange focus:ring-orange/25"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-sm font-semibold text-orange hover:text-orange-dark"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r bg-orange hover:bg-orange-dark text-white font-bold text-sm shadow-md shadow-orange/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  <span>{submitting ? 'Signing in...' : 'Sign in to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-rule" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-muted font-semibold">
                    Or continue with
                  </span>
                </div>
              </div>

              <a
                href="/signup/"
                className="w-full py-3 px-5 rounded-xl border-2 border-rule hover:border-orange hover:bg-ivory text-ink font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>Create new account</span>
                <ArrowRight className="w-4 h-4 text-orange" />
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Support Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-7 relative space-y-4">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 right-4 text-muted hover:text-ink/80 p-1"
              aria-label="Close reset password modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-xl font-extrabold text-ink">Need Password Help?</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Online OTP password reset is currently disabled. Please contact our Jaipur support
                desk from your registered mobile number or email to reset your account password
                immediately.
              </p>
            </div>

            <div className="pt-2 flex gap-3">
              <a
                href="/contact/"
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r bg-orange text-white font-bold text-sm text-center"
              >
                Contact Support →
              </a>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-rule text-ink/80 font-bold text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
