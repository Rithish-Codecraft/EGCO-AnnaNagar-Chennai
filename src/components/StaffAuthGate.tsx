import React, { useEffect, useState } from 'react';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import { STAFF_AUTH_PAUSED } from '../config/shop';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BrandMark } from './BrandMark';

interface StaffAuthGateProps {
  requiredRole: 'manager' | 'owner';
  children: React.ReactNode;
}

export function StaffAuthGate({ requiredRole, children }: StaffAuthGateProps) {
  const [checking, setChecking] = useState(!STAFF_AUTH_PAUSED);
  const [authorized, setAuthorized] = useState(STAFF_AUTH_PAUSED);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (STAFF_AUTH_PAUSED) return;
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase Auth is not configured.');
      setChecking(false);
      return;
    }

    let cancelled = false;
    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled) return;
      if (!data.session?.user) {
        setChecking(false);
        return;
      }
      const { data: profile } = await supabase!
        .from('staff_profiles')
        .select('role')
        .eq('id', data.session.user.id)
        .maybeSingle();

      const allowed =
        profile &&
        (requiredRole === 'manager'
          ? profile.role === 'manager' || profile.role === 'owner'
          : profile.role === 'owner');

      setAuthorized(Boolean(allowed));
      if (!allowed) setError('Your account does not have permission for this portal.');
      setChecking(false);
    });

    return () => {
      cancelled = true;
    };
  }, [requiredRole]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setError('');
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInErr || !data.user) {
      setError(signInErr?.message || 'Invalid credentials');
      setSubmitting(false);
      return;
    }

    const { data: profile } = await supabase
      .from('staff_profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle();

    const allowed =
      profile &&
      (requiredRole === 'manager'
        ? profile.role === 'manager' || profile.role === 'owner'
        : profile.role === 'owner');

    if (!allowed) {
      setError(`This account does not have ${requiredRole} access.`);
      await supabase.auth.signOut();
      setSubmitting(false);
      return;
    }

    setAuthorized(true);
    setSubmitting(false);
  }

  if (authorized) return <>{children}</>;

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2]">
        <Loader2 className="h-7 w-7 animate-spin text-[#6B3E26]" />
      </div>
    );
  }

  return (
    <div className="brand-luxury-surface flex min-h-screen items-center justify-center p-6">
      <div className="surface-card w-full max-w-md rounded-3xl p-8">
        <div className="mb-6 flex items-center justify-between">
          <BrandMark variant="dark" />
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5EC] px-3 py-1 text-xs font-semibold text-[#6B3E26]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {requiredRole === 'owner' ? 'Owner' : 'Manager'}
          </span>
        </div>

        <h1 className="font-display text-2xl font-semibold text-[#1C1510]">
          Staff Console Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#6C5D50]">
          Sign in with your authorized EGCO account to access live operations.
        </p>

        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6C5D50]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#1C1510] outline-none focus:border-[#9A5B32]"
              placeholder="staff@egco.in"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6C5D50]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#1C1510] outline-none focus:border-[#9A5B32]"
              placeholder="••••••••"
            />
          </div>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6B3E26] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#56301C] disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Continue to Portal
          </button>
        </form>
      </div>
    </div>
  );
}
