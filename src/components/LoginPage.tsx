import React, { useState } from 'react';
import { Warehouse, Eye, EyeOff, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

export interface AuthSession {
  username: string;
  loggedInAt: number;
  lastActiveAt: number;
}

const AUTH_STORAGE_KEY = 'scentpack_auth_session_v1';
export const SESSION_TIMEOUT_MS = 15 * 60 * 1000;

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (typeof parsed.username !== 'string' || parsed.username.trim().length === 0) {
      return null;
    }

    const now = Date.now();
    const loggedInAt = typeof parsed.loggedInAt === 'number' ? parsed.loggedInAt : now;
    const lastActiveAt = typeof parsed.lastActiveAt === 'number' ? parsed.lastActiveAt : loggedInAt;

    if (now - lastActiveAt > SESSION_TIMEOUT_MS) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return {
      username: parsed.username,
      loggedInAt,
      lastActiveAt,
    };
  } catch {
    return null;
  }
}

export function touchAuthSession(): AuthSession | null {
  const session = loadAuthSession();
  if (!session) return null;
  const updated: AuthSession = {
    ...session,
    lastActiveAt: Date.now(),
  };
  saveAuthSession(updated);
  return updated;
}

export function saveAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const normalizedUser = username.trim().toLowerCase();
    const rawPassword = password;

    if (normalizedUser === 'sortir' && rawPassword === 'Sortirjay4') {
      const now = Date.now();
      const session: AuthSession = {
        username: 'sortir',
        loggedInAt: now,
        lastActiveAt: now,
      };
      saveAuthSession(session);
      onLoginSuccess(session);
      setIsLoading(false);
      return;
    }

    setError('Username atau password yang Anda masukkan salah. Silakan coba lagi.');
    setIsLoading(false);
  };

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col justify-center items-center px-4 py-12 select-none transition-colors"
      id="login-container"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800 shadow-xl shadow-slate-200/50 dark:shadow-black/40 p-7 sm:p-8 relative overflow-hidden"
        id="login-card"
      >
        <div className="absolute right-0 top-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center mb-8 flex flex-col items-center relative">
          <div className="flex items-center justify-center gap-3 mb-2" id="login-logo-container">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center border border-blue-100/60 dark:border-blue-900/50 shadow-sm shrink-0">
              <Warehouse className="w-7 h-7" id="login-logo-icon" />
            </div>
            <span
              className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight leading-tight text-left"
              id="login-logo-text"
            >
              GudangKita ScentPack
            </span>
          </div>
          <p className="text-slate-400 dark:text-zinc-400 text-xs mt-1">
            Sistem Scan &amp; Sortir Paket Gudang
          </p>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div
            className="mb-6 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 rounded-2xl flex items-start gap-2.5 text-rose-800 dark:text-rose-200 text-xs leading-relaxed"
            id="login-error-alert"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="font-medium">{error}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5 relative" id="login-form">
          <div className="space-y-1.5">
            <label htmlFor="username-input" className="block text-xs font-bold text-slate-700 dark:text-zinc-300">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-zinc-500">
                <UserIcon className="w-4 h-4" />
              </div>
              <input
                id="username-input"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username Anda"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password-input" className="block text-xs font-bold text-slate-700 dark:text-zinc-300">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-zinc-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
              />
              <button
                type="button"
                id="password-toggle-btn"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 focus:outline-none transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            id="login-submit-btn"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/15 hover:shadow-lg hover:shadow-blue-500/20 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 disabled:opacity-50 disabled:pointer-events-none mt-2 text-center cursor-pointer"
          >
            {isLoading ? 'Memverifikasi...' : 'Masuk ke Aplikasi'}
          </button>
        </form>
      </div>
    </div>
  );
};
