import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types/auth';
import { Button } from '../components/common/Button';

export const LoginPage: React.FC = () => {
  const { user, isDemoMode, signIn, signInDemo, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const target = user.role === UserRole.SITE_MANAGER ? '/site-manager' : '/supervisor';
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch {
      // error is stored in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-navy-800 bg-white p-8 shadow-2xl">
      <div className="border-l-4 border-brand-gold pl-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">AARVITH</h1>
        <p className="text-xs font-medium text-slate-500">
          AARVITH Workforce Management System • Shipyard Operations
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-navy-900">
            Work Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@aarvith.com"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-xs font-semibold text-navy-900">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
          <Lock className="h-4 w-4" />
          {submitting ? 'Signing in...' : 'Sign in with Firebase'}
        </Button>
      </form>

      {isDemoMode && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
            <ShieldCheck className="h-4 w-4" />
            <span>Phase 1 UI Preview (Demo Accounts)</span>
          </div>
          <p className="mt-1 text-[11px] text-amber-800">
            Firebase credentials are not configured in <code>.env</code>. Preview role shells using
            labeled demo data:
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={() => signInDemo('site_manager')}
            >
              Site Manager Demo
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => signInDemo('supervisor')}
            >
              Supervisor Demo
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
