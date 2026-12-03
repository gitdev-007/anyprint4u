import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert, Terminal } from 'lucide-react';
import { ApiError, loginAdmin, type AdminSession } from '../lib/api';

interface LoginGateProps {
  onSuccess: (session: AdminSession) => void;
}

export function LoginGate({ onSuccess }: LoginGateProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Enter both admin username and password.');
      return;
    }

    setLoading(true);
    try {
      const session = await loginAdmin(username.trim(), password);
      onSuccess(session);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach the API server. Check that apps/api is running.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0B0E] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle grid backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-[#272730] bg-[#131318] p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-[#E8501F]/15 border border-[#E8501F]/40 flex items-center justify-center text-[#E8501F]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E8501F]">
              Restricted Access
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[#F5F4F0]">
              Shree Market & Admin Console
            </h1>
          </div>
        </div>

        <p className="text-sm text-[#9A9AA6] mb-6 leading-relaxed">
          Isolated administration & market intelligence portal. Sign in with your strict operator
          credentials to access live revenue, demand, competitor, and print-desk telemetry.
        </p>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-mono uppercase tracking-wider text-[#9A9AA6] mb-1.5"
            >
              Admin Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="shree-admin"
              className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-mono uppercase tracking-wider text-[#9A9AA6] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-4 py-2.5 pr-11 text-sm text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9AA6] hover:text-[#F5F4F0] p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-xl bg-[#E8501F] hover:bg-[#d64517] disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {loading ? 'Verifying Credentials…' : 'Unlock Admin Console'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#272730] flex items-center justify-between text-[11px] font-mono text-[#6E6E7A]">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5" />
            HMAC-SHA256 Session
          </span>
          <span>Rate-limited · No public route</span>
        </div>
      </div>
    </div>
  );
}
