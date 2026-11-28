'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { StudioButton } from '@/components/studio/StudioButton';
import { StudioInput } from '@/components/studio/StudioControls';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { ArrowRightIcon, CheckIcon, MailIcon } from '@/components/icons';

interface SignInFormProps {
  callbackUrl: string;
  initialError?: string;
  supabaseReady: boolean;
}

export function SignInForm({ callbackUrl, initialError, supabaseReady }: SignInFormProps) {
  const router = useRouter();
  const [mode, setMode] = React.useState<'magic' | 'password'>('magic');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(initialError || null);

  const handleGoogleSignIn = async () => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase environment variables are not configured yet.');
      return;
    }
    setLoading(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(callbackUrl)}`;
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase environment variables are not configured yet.');
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(callbackUrl)}`;
      if (mode === 'magic') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: redirectTo },
        });
        if (otpError) throw otpError;
        setMessage('Magic sign-in link sent. Check your inbox to continue.');
      } else if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (signUpError) throw signUpError;
        setMessage('Account created. Check your email to verify and sign in.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)] sm:p-8">
      {!supabaseReady && (
        <div className="mb-5 rounded-[12px] border border-[#FDE68A] bg-[var(--swb-warning-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--swb-warning)]">
          Configure <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{' '}
          <code className="font-mono">.env.local</code> to activate live authentication.
        </div>
      )}

      <StudioButton
        type="button"
        variant="outline"
        className="w-full"
        disabled={loading}
        onClick={handleGoogleSignIn}
      >
        Continue with Google
      </StudioButton>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-hairline" />
        <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-muted uppercase">
          OR EMAIL
        </span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      <div className="mb-5 flex justify-center">
        <SegmentedTabs
          layoutId="signin-mode"
          value={mode}
          onValueChange={(v) => {
            setMode(v as 'magic' | 'password');
            setError(null);
            setMessage(null);
          }}
          options={[
            { value: 'magic', label: 'Magic Link' },
            { value: 'password', label: 'Password' },
          ]}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
          >
            Email address
          </label>
          <StudioInput
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {mode === 'password' && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setIsSignUp((prev) => !prev)}
                className="cursor-pointer font-mono text-[11px] font-semibold text-brand-deep hover:underline"
              >
                {isSignUp ? 'Already have an account?' : 'Create new account'}
              </button>
            </div>
            <StudioInput
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        )}

        {error && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[var(--swb-danger-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--swb-danger)]">
            {error}
          </div>
        )}

        {message && (
          <div className="flex items-start gap-2 rounded-[12px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--swb-mint)]">
            <CheckIcon size={16} className="mt-0.5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <StudioButton type="submit" variant="ink" className="w-full" disabled={loading}>
          {mode === 'magic' ? (
            <>
              <MailIcon size={16} />
              {loading ? 'Sending link...' : 'Send Magic Link'}
            </>
          ) : (
            <>
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
              <ArrowRightIcon size={16} />
            </>
          )}
        </StudioButton>
      </form>
    </div>
  );
}
