'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRightIcon, CheckIcon, MessageCircleIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';
import { formatInr } from '@/lib/utils';

export function AutomationRoiCalculator() {
  const [teamSize, setTeamSize] = React.useState(4);
  const [hoursPerWeek, setHoursPerWeek] = React.useState(8);
  const [hourlyRateInr, setHourlyRateInr] = React.useState(450);

  const monthlyHours = Math.round(teamSize * hoursPerWeek * 4.33);
  const monthlySavingsInr = monthlyHours * hourlyRateInr;
  const yearlySavingsInr = monthlySavingsInr * 12;

  return (
    <div className="not-prose my-8 rounded-[22px] border border-hairline bg-paper p-5 shadow-[var(--shadow-subtle)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
          INTERACTIVE CALCULATOR
        </span>
        <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
          AI AUTOMATION ROI
        </span>
      </div>
      <h3 className="mt-2 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
        Estimate Your Monthly Time &amp; Cost Savings
      </h3>
      <p className="mt-1 text-sm text-charcoal">
        Move the sliders to estimate what manual lead follow-ups, data entry, and WhatsApp triage
        cost your team each month.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Team Members</span>
            <span className="text-brand-deep">{teamSize}</span>
          </div>
          <input
            type="range"
            min={1}
            max={25}
            value={teamSize}
            onChange={(e) => setTeamSize(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Manual Hrs / Week</span>
            <span className="text-brand-deep">{hoursPerWeek}h</span>
          </div>
          <input
            type="range"
            min={2}
            max={25}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Avg Cost / Hour</span>
            <span className="text-brand-deep">{formatInr(hourlyRateInr)}</span>
          </div>
          <input
            type="range"
            min={150}
            max={2000}
            step={50}
            value={hourlyRateInr}
            onChange={(e) => setHourlyRateInr(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[16px] border border-hairline bg-pure p-4">
          <div className="font-mono text-[10px] font-bold text-muted uppercase">
            Hours Freed / Month
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-ink">{monthlyHours} hrs</div>
        </div>
        <div className="rounded-[16px] border border-hairline bg-pure p-4">
          <div className="font-mono text-[10px] font-bold text-muted uppercase">
            Est. Monthly Savings
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-brand-deep">
            {formatInr(monthlySavingsInr)}
          </div>
        </div>
        <div className="rounded-[16px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] p-4">
          <div className="font-mono text-[10px] font-bold text-[var(--swb-mint)] uppercase">
            Est. Yearly Savings
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--swb-mint)]">
            {formatInr(yearlySavingsInr)}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href="/inquiry?ref=ai-automation"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs font-bold text-alabaster transition-colors hover:bg-brand-deep"
        >
          Automate This Workflow
          <ArrowRightIcon size={14} />
        </Link>
        <a
          href={`${BRAND.whatsappHref}?text=${encodeURIComponent(
            `Hi SoWeBuild, I used your AI ROI calculator (${teamSize} team members, ~${monthlyHours} hrs/month manual work) and want to discuss automation.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp (opens in a new tab)"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--swb-mint-border)] bg-pure px-4 font-mono text-xs font-bold text-[var(--swb-mint)] transition-colors hover:bg-[var(--swb-mint-bg)]"
        >
          <MessageCircleIcon size={14} />
          WhatsApp Estimate
        </a>
      </div>
    </div>
  );
}

export function AccountingCostCompare() {
  const [branches, setBranches] = React.useState(2);
  const [monthlyInvoices, setMonthlyInvoices] = React.useState(500);
  const [staffCount, setStaffCount] = React.useState(3);

  const manualReconcileHours = Math.round((monthlyInvoices / 100) * 3.5 + branches * 6);
  const perUserSaasYearly = staffCount * 18000;
  const threeYearSaasCost = perUserSaasYearly * 3;
  const customThreeYearEst = 140000 + Math.max(0, branches - 1) * 25000;

  return (
    <div className="not-prose my-8 rounded-[22px] border border-hairline bg-paper p-5 shadow-[var(--shadow-subtle)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
          INTERACTIVE COMPARISON
        </span>
        <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
          3-YEAR COST CHECK
        </span>
      </div>
      <h3 className="mt-2 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
        Per-Seat Subscription Software vs. Custom Accounting Software
      </h3>
      <p className="mt-1 text-sm text-charcoal">
        Compare typical per-user ERP/accounting renewals over 3 years against owning a custom
        GST-ready system built for your workflow.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Branches / Godowns</span>
            <span className="text-brand-deep">{branches}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={branches}
            onChange={(e) => setBranches(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Staff Users</span>
            <span className="text-brand-deep">{staffCount}</span>
          </div>
          <input
            type="range"
            min={1}
            max={20}
            value={staffCount}
            onChange={(e) => setStaffCount(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block">
          <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
            <span>Invoices / Month</span>
            <span className="text-brand-deep">{monthlyInvoices}</span>
          </div>
          <input
            type="range"
            min={100}
            max={5000}
            step={100}
            value={monthlyInvoices}
            onChange={(e) => setMonthlyInvoices(Number(e.target.value))}
            className="mt-2 w-full accent-[#7C3AED]"
          />
        </label>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[16px] border border-hairline bg-pure p-4">
          <div className="font-mono text-[10px] font-bold text-muted uppercase">
            3-Yr Per-Seat SaaS (Est.)
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-ink">
            {formatInr(threeYearSaasCost)}
          </div>
          <p className="mt-1 text-xs text-muted">At ₹1,500/user/mo average</p>
        </div>
        <div className="rounded-[16px] border border-hairline bg-pure p-4">
          <div className="font-mono text-[10px] font-bold text-muted uppercase">
            Custom Build (Est.)
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-brand-deep">
            {formatInr(customThreeYearEst)}
          </div>
          <p className="mt-1 text-xs text-muted">No per-seat fee when team grows</p>
        </div>
        <div className="rounded-[16px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] p-4">
          <div className="font-mono text-[10px] font-bold text-[var(--swb-mint)] uppercase">
            Manual Reconciliation
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--swb-mint)]">
            ~{manualReconcileHours} hrs/mo
          </div>
          <p className="mt-1 text-xs text-[var(--swb-mint)]/85">Potential time cut via automation</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href="/inquiry?ref=custom-accounting-software"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs font-bold text-alabaster transition-colors hover:bg-brand-deep"
        >
          Scope Custom Accounting Software
          <ArrowRightIcon size={14} />
        </Link>
      </div>
    </div>
  );
}

const SAAS_ITEMS = [
  { id: 'zapier', label: 'Zapier / Make automation', replaceWith: 'n8n (Self-hosted)', monthlyInr: 4200 },
  { id: 'email', label: 'Mailchimp / Email campaigns', replaceWith: 'Listmonk', monthlyInr: 2800 },
  { id: 'analytics', label: 'Paid web analytics', replaceWith: 'Umami / Plausible CE', monthlyInr: 1600 },
  { id: 'crm', label: 'Per-seat CRM & ERP', replaceWith: 'ERPNext / Custom Panel', monthlyInr: 6500 },
  { id: 'bi', label: 'BI & Reporting dashboards', replaceWith: 'Metabase OSS', monthlyInr: 3500 },
  { id: 'drive', label: 'Extra team cloud storage', replaceWith: 'Nextcloud', monthlyInr: 2400 },
] as const;

export function OpenSourceSavingsCalc() {
  const [selected, setSelected] = React.useState<string[]>(['zapier', 'email', 'analytics']);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const monthlySaved = SAAS_ITEMS.filter((item) => selected.includes(item.id)).reduce(
    (sum, item) => sum + item.monthlyInr,
    0
  );
  const hostingOffset = selected.length > 0 ? 1500 : 0;
  const netYearly = Math.max(0, (monthlySaved - hostingOffset) * 12);

  return (
    <div className="not-prose my-8 rounded-[22px] border border-hairline bg-paper p-5 shadow-[var(--shadow-subtle)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
          INTERACTIVE STACK BUILDER
        </span>
        <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
          OPEN-SOURCE SAVINGS
        </span>
      </div>
      <h3 className="mt-2 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
        Pick Paid Tools to Replace With Open-Source
      </h3>
      <p className="mt-1 text-sm text-charcoal">
        Select the subscriptions you pay for today. We deduct ~₹1,500/month for one VPS server
        running your self-hosted stack.
      </p>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {SAAS_ITEMS.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              aria-pressed={checked}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border p-3.5 text-left transition-colors ${
                checked
                  ? 'border-brand bg-lilac/70 text-ink'
                  : 'border-hairline bg-pure text-charcoal hover:border-brand/40'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    checked ? 'border-brand bg-brand text-pure' : 'border-hairline bg-pure'
                  }`}
                >
                  {checked && <CheckIcon size={14} />}
                </span>
                <div>
                  <div className="text-xs font-bold text-ink">{item.label}</div>
                  <div className="font-mono text-[10px] text-brand-deep">
                    -&gt; {item.replaceWith}
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold text-ink">
                {formatInr(item.monthlyInr)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col justify-between gap-4 rounded-[16px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="font-mono text-[10px] font-bold text-[var(--swb-mint)] uppercase">
            ESTIMATED NET YEARLY SAVINGS (AFTER VPS)
          </div>
          <div className="mt-0.5 font-mono text-2xl font-extrabold text-[var(--swb-mint)]">
            {formatInr(netYearly)} / year
          </div>
        </div>
        <Link
          href="/inquiry?ref=open-source-stack"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs font-bold text-alabaster transition-colors hover:bg-brand-deep"
        >
          Set Up My Stack
          <ArrowRightIcon size={14} />
        </Link>
      </div>
    </div>
  );
}

export function StudioBlogCta({
  eyebrow = 'SOWEBUILD STUDIO · MUMBAI',
  title,
  description,
  primaryLabel = 'Start a Project',
  primaryHref = '/inquiry',
  whatsappMessage = 'Hi SoWeBuild, I read your guide and would like to discuss a project.',
}: {
  eyebrow?: string;
  title: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  whatsappMessage?: string;
}) {
  return (
    <div className="not-prose my-8 rounded-[22px] border border-hairline bg-ink p-6 text-alabaster shadow-[var(--shadow-card)] sm:p-8">
      <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#C4B5FD] uppercase">
        {eyebrow}
      </span>
      <h3 className="mt-2 font-sans text-2xl font-extrabold tracking-[-0.02em] text-pure">
        {title}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-alabaster/80">{description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href={primaryHref}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-pure px-5 font-mono text-xs font-bold text-ink transition-transform hover:-translate-y-0.5"
        >
          {primaryLabel}
          <ArrowRightIcon size={14} />
        </Link>
        <a
          href={`${BRAND.whatsappHref}?text=${encodeURIComponent(whatsappMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp (opens in a new tab)"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--swb-mint-border)] bg-[var(--swb-mint)] px-5 font-mono text-xs font-bold text-pure transition-transform hover:-translate-y-0.5"
        >
          <MessageCircleIcon size={14} />
          WhatsApp {BRAND.whatsappDisplay}
        </a>
      </div>
    </div>
  );
}

export function BlogFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="not-prose my-8 space-y-3">
      {items.map((item) => (
        <details
          key={item.q}
          className="group rounded-[16px] border border-hairline bg-alabaster px-5 py-4 open:bg-pure"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-sans text-sm font-bold text-ink">
            <span>{item.q}</span>
            <span className="font-mono text-base text-brand-deep transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-2.5 text-sm leading-relaxed text-charcoal">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
