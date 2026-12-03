import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { setLocalSession } from '../../lib/auth';
import { loginWithMobile, resetPasswordWithOtp, sendAuthOtp } from '../../lib/authApi';

export default function LoginView() {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forgot password modal state (3-step flow matching Super91)
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2 | 3>(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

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

  async function handleSendResetOtp(e: React.FormEvent) {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);
    setDevOtpHint(null);

    if (!resetEmail.trim()) {
      setResetError('Please enter your registered email address.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await sendAuthOtp({
        channel: 'email',
        target: resetEmail.trim(),
        purpose: 'reset_password',
      });
      if (res.devOtp) setDevOtpHint(res.devOtp);
      setResetStep(2);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Could not send OTP.');
    } finally {
      setResetLoading(false);
    }
  }

  function handleVerifyResetOtpStep(e: React.FormEvent) {
    e.preventDefault();
    setResetError(null);
    if (!/^\d{6}$/.test(resetOtp.trim())) {
      setResetError('Please enter the 6-digit OTP.');
      return;
    }
    setResetStep(3);
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setResetError(null);

    if (newPassword.length < 8 || !/\d/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      setResetError('Password must be 8+ chars with at least one number and one special character.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetLoading(true);
    try {
      const msg = await resetPasswordWithOtp({
        email: resetEmail.trim(),
        otpCode: resetOtp.trim(),
        newPassword,
      });
      setResetSuccess(msg);
      setTimeout(() => {
        setForgotOpen(false);
        setResetStep(1);
        setResetOtp('');
        setNewPassword('');
        setConfirmNewPassword('');
        setResetSuccess(null);
      }, 1500);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Minimal Centered Logo Header */}
      <header className="w-full bg-white border-b border-slate-200 py-4 px-6 flex justify-center">
        <a href="/" className="flex flex-col items-center group">
          <div className="text-2xl font-black tracking-tight leading-none">
            <span className="text-sky-500">SHREE</span>
            <span className="text-pink-600">91</span>
          </div>
          <span className="text-[11px] font-medium text-slate-500 mt-1">
            Jaipur&apos;s Affordable Printing &amp; Gifting Solution
          </span>
        </a>
      </header>

      {/* Main Split Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-pink-500/20 blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>SHREE COINS LOYALTY ENABLED</span>
              </div>

              <div>
                <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                  Welcome Back to SHREE91
                </h1>
                <p className="text-blue-100 text-sm mt-3 leading-relaxed">
                  Manage your print orders, download GST invoices, track express dispatches, and
                  redeem Super Coins on every custom print run.
                </p>
              </div>

              <div className="space-y-4 pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 text-sky-200" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Fast Pan-India Dispatch</div>
                    <div className="text-xs text-blue-100/80">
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
                    <div className="text-xs text-blue-100/80">
                      Pre-press artwork check before every offset or digital run.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-yellow-300" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Partner &amp; Corporate Pricing</div>
                    <div className="text-xs text-blue-100/80">
                      Unlock wholesale tiers &amp; instant GST billing in your dashboard.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-8 mt-8 border-t border-white/15 text-xs text-blue-100 flex items-center justify-between">
              <span>Trusted by 10,000+ businesses</span>
              <span className="font-bold text-white">★ 4.9/5 Rating</span>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Sign In to Your Account
                </h2>
                <p className="text-sm text-slate-500 mt-1">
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
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 flex items-center gap-1.5 text-slate-500 text-sm font-semibold border-r border-slate-200 pr-2.5">
                      <Phone className="w-4 h-4 text-blue-600" />
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number"
                      className="w-full pl-20 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Password *
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-300 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 text-slate-400 hover:text-slate-700 p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(true);
                      setResetStep(1);
                      setResetError(null);
                      setResetSuccess(null);
                    }}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  <span>{submitting ? 'Signing in...' : 'Sign in to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-slate-400 font-semibold">
                    Or continue with
                  </span>
                </div>
              </div>

              <a
                href="/signup/"
                className="w-full py-3 px-5 rounded-xl border-2 border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>Create new account</span>
                <ArrowRight className="w-4 h-4 text-blue-600" />
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* 3-Step Reset Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-7 relative space-y-5">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1"
              aria-label="Close reset password modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Step {resetStep} of 3
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">Reset Password</h3>
              <p className="text-xs text-slate-500 mt-1">
                {resetStep === 1 && 'Enter your registered email address to receive a 6-digit OTP.'}
                {resetStep === 2 && `Enter the 6-digit OTP sent to ${resetEmail}.`}
                {resetStep === 3 && 'Create a strong new password for your account.'}
              </p>
            </div>

            {resetError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {resetError}
              </div>
            )}
            {resetSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                {resetSuccess}
              </div>
            )}
            {devOtpHint && resetStep === 2 && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                Dev Mode OTP: <strong className="font-mono">{devOtpHint}</strong>
              </div>
            )}

            {resetStep === 1 && (
              <form onSubmit={handleSendResetOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Registered Email Address *
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <span>{resetLoading ? 'Sending OTP...' : 'Send OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {resetStep === 2 && (
              <form onSubmit={handleVerifyResetOtpStep} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    6-Digit OTP *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-center font-mono text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {resetStep === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    New Password *
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 chars, number + special char"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <span>{resetLoading ? 'Updating...' : 'Update Password'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
