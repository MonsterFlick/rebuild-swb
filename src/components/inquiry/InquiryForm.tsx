'use client';

import * as React from 'react';
import Script from 'next/script';
import {
  BUDGET_RANGES,
  PROJECT_TYPES,
  TIMELINES,
  type InquiryPayload,
} from '@/lib/validation/inquiry';
import { ChoiceChips, StudioInput, StudioTextarea } from '@/components/studio/StudioControls';
import { MagneticButton } from '@/components/studio/StudioButton';
import { ArrowRightIcon, CheckIcon, CopyIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export function InquiryForm({ referenceSlug }: { referenceSlug?: string }) {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [projectType, setProjectType] = React.useState<InquiryPayload['projectType']>(
    PROJECT_TYPES[0]
  );
  const [budgetRange, setBudgetRange] = React.useState<InquiryPayload['budgetRange']>(
    BUDGET_RANGES[1]
  );
  const [timeline, setTimeline] = React.useState<InquiryPayload['timeline']>(TIMELINES[1]);
  const [brief, setBrief] = React.useState(
    referenceSlug ? `Interested in a build similar to "${referenceSlug}". ` : ''
  );
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  const turnstileRef = React.useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = React.useRef<string | null>(null);
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const mountTurnstile = React.useCallback(() => {
    if (!siteKey || !turnstileRef.current || !window.turnstile || turnstileWidgetId.current) {
      return;
    }
    turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
      sitekey: siteKey,
      theme: 'light',
      callback: (token) => setTurnstileToken(token),
      'expired-callback': () => setTurnstileToken(''),
    });
  }, [siteKey]);

  React.useEffect(() => {
    mountTurnstile();
  }, [mountTurnstile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          projectType,
          budgetRange,
          timeline,
          brief,
          turnstileToken,
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to submit brief right now.');
        if (window.turnstile && turnstileWidgetId.current) {
          window.turnstile.reset(turnstileWidgetId.current);
          setTurnstileToken('');
        }
        return;
      }

      setSubmittedId(data.id || 'confirmed');
    } catch {
      setError('Network error while sending brief. Please try again or reach out on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-[24px] border border-[var(--swb-mint-border)] bg-pure p-8 shadow-[var(--shadow-card)] sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--swb-mint-bg)] text-[var(--swb-mint)]">
          <CheckIcon size={24} />
        </div>
        <h2 className="mt-5 font-sans text-2xl font-extrabold tracking-[-0.03em] text-ink">
          Brief received.
        </h2>
        <p className="mt-2 text-base text-charcoal">
          Expect a direct engineering reply from {BRAND.founder} within 24 hours.
        </p>
        <div className="mt-5 rounded-[12px] border border-hairline bg-alabaster px-4 py-3 font-mono text-xs text-muted">
          REFERENCE ID · {submittedId.slice(0, 12).toUpperCase()}
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmittedId(null);
            setBrief('');
          }}
          className="mt-6 cursor-pointer font-mono text-xs font-bold tracking-[0.08em] text-brand-deep uppercase hover:underline"
        >
          Submit another brief
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)] sm:p-8">
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={mountTurnstile}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inq-name"
              className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
            >
              Your Name *
            </label>
            <StudioInput
              id="inq-name"
              required
              minLength={2}
              placeholder="Aarav Mehta"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="inq-email"
              className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
            >
              Email Address *
            </label>
            <StudioInput
              id="inq-email"
              type="email"
              required
              placeholder="aarav@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="inq-phone"
            className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
          >
            Phone / WhatsApp (Optional)
          </label>
          <StudioInput
            id="inq-phone"
            type="tel"
            placeholder="+91 98XXX XXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div>
          <span className="mb-2 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase">
            Project Type
          </span>
          <ChoiceChips
            options={PROJECT_TYPES}
            value={projectType}
            onChange={(v) => setProjectType(v as InquiryPayload['projectType'])}
          />
        </div>

        <div>
          <span className="mb-2 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase">
            Estimated Budget
          </span>
          <ChoiceChips
            options={BUDGET_RANGES}
            value={budgetRange}
            onChange={(v) => setBudgetRange(v as InquiryPayload['budgetRange'])}
          />
        </div>

        <div>
          <span className="mb-2 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase">
            Target Timeline
          </span>
          <ChoiceChips
            options={TIMELINES}
            value={timeline}
            onChange={(v) => setTimeline(v as InquiryPayload['timeline'])}
          />
        </div>

        <div>
          <label
            htmlFor="inq-brief"
            className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
          >
            Project Brief *
          </label>
          <StudioTextarea
            id="inq-brief"
            rows={4}
            required
            minLength={20}
            maxLength={3000}
            placeholder="Describe what you want to build, target users, and any integrations or deadlines..."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
        </div>

        {siteKey && <div ref={turnstileRef} className="min-h-[65px]" />}

        {error && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[var(--swb-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--swb-danger)]">
            {error}
          </div>
        )}

        <MagneticButton type="submit" variant="ink" size="lg" disabled={submitting}>
          {submitting ? 'Sending brief...' : 'Send Project Brief'}
          <ArrowRightIcon size={16} />
        </MagneticButton>
      </form>
    </div>
  );
}

export function CopyEmailChip() {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-cursor="interactive"
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-pure px-4 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:border-brand/50 hover:bg-lilac/60"
    >
      {copied ? (
        <>
          <CheckIcon size={14} className="text-[var(--swb-mint)]" />
          Copied {BRAND.email}
        </>
      ) : (
        <>
          <CopyIcon size={14} className="text-brand-deep" />
          {BRAND.email}
        </>
      )}
    </button>
  );
}
