'use client';

import * as React from 'react';
import { StudioButton } from '@/components/studio/StudioButton';
import { StudioInput } from '@/components/studio/StudioControls';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  WhatsAppIcon,
} from '@/components/icons';
import {
  applyWhatsAppFormatting,
  buildWebsiteButtonSnippet,
  buildWhatsAppLink,
  normalizeWhatsAppPhone,
  WHATSAPP_MESSAGE_PRESETS,
  type WhatsAppFormatKind,
} from '@/tools/whatsapp-utils';
import {
  renderQrCardToCanvas,
  renderQrCardToSvg,
  type QrRenderOptions,
} from '@/tools/qr-renderer';
import type { QrEyeShape, QrModuleShape } from '@/tools/qr-templates';
import { cn } from '@/lib/utils';

function renderInlineFormatting(text: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|`[^`\n]+`)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const inner = token.slice(1, -1);
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('*')) {
      parts.push(
        <strong key={key} className="font-bold text-ink">
          {inner}
        </strong>
      );
    } else if (token.startsWith('_')) {
      parts.push(
        <em key={key} className="italic">
          {inner}
        </em>
      );
    } else if (token.startsWith('~')) {
      parts.push(
        <del key={key} className="line-through opacity-75">
          {inner}
        </del>
      );
    } else if (token.startsWith('`')) {
      parts.push(
        <code
          key={key}
          className="rounded bg-black/5 px-1 py-0.5 font-mono text-[12px] text-ink"
        >
          {inner}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function WhatsAppFormattedPreview({ message }: { message: string }) {
  const trimmed = message.trim();
  if (!trimmed) {
    return (
      <span className="text-xs italic text-muted">
        Start typing a pre-filled message to preview WhatsApp formatting...
      </span>
    );
  }

  const lines = message.split('\n');
  return (
    <div className="space-y-1 text-[13px] leading-relaxed text-ink">
      {lines.map((line, i) => {
        if (!line.trim()) {
          return <div key={i} className="h-2" />;
        }
        if (line.startsWith('> ')) {
          return (
            <div
              key={i}
              className="border-l-2 border-[var(--swb-mint)] pl-2.5 text-charcoal"
            >
              {renderInlineFormatting(line.slice(2), `q-${i}`)}
            </div>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--swb-mint)]" />
              <span>{renderInlineFormatting(line.slice(2), `li-${i}`)}</span>
            </div>
          );
        }
        return <div key={i}>{renderInlineFormatting(line, `p-${i}`)}</div>;
      })}
    </div>
  );
}

export function WhatsAppLinkTool() {
  const [countryCode, setCountryCode] = React.useState('91');
  const [phone, setPhone] = React.useState('75886 66776');
  const [message, setMessage] = React.useState<string>(WHATSAPP_MESSAGE_PRESETS[0].message);

  const [buttonLabel, setButtonLabel] = React.useState('Chat on WhatsApp');
  const [buttonTheme, setButtonTheme] = React.useState<'emerald' | 'dark' | 'outline'>('emerald');
  const [codeFramework, setCodeFramework] = React.useState<'html' | 'react'>('html');

  const [copiedKey, setCopiedKey] = React.useState<'link' | 'code' | null>(null);

  // WhatsApp QR customization state
  const [qrFrame, setQrFrame] = React.useState<'card' | 'plain'>('card');
  const [qrShowIcon, setQrShowIcon] = React.useState(true);
  const [qrIncludeMsg, setQrIncludeMsg] = React.useState(true);
  const [qrTitle, setQrTitle] = React.useState('Chat on WhatsApp');
  const [qrSubtitle, setQrSubtitle] = React.useState('');
  const [qrColorPreset, setQrColorPreset] = React.useState<'emerald' | 'ink' | 'violet'>('emerald');
  const [qrModuleShape, setQrModuleShape] = React.useState<QrModuleShape>('rounded');
  const [qrEyeShape, setQrEyeShape] = React.useState<QrEyeShape>('rounded');
  const [qrShowAttribution, setQrShowAttribution] = React.useState(true);

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const qrCanvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const e164Phone = React.useMemo(
    () => normalizeWhatsAppPhone(countryCode, phone),
    [countryCode, phone]
  );

  const waLink = React.useMemo(
    () => buildWhatsAppLink({ countryCode, phone, message }),
    [countryCode, phone, message]
  );

  const shortDisplayUrl = e164Phone ? `wa.me/${e164Phone}` : 'wa.me/';

  const buttonSnippet = React.useMemo(
    () =>
      buildWebsiteButtonSnippet({
        href: waLink,
        label: buttonLabel,
        theme: buttonTheme,
        framework: codeFramework,
      }),
    [waLink, buttonLabel, buttonTheme, codeFramework]
  );

  const qrPayload = React.useMemo(
    () =>
      qrIncludeMsg
        ? waLink
        : buildWhatsAppLink({ countryCode, phone, message: '' }),
    [qrIncludeMsg, waLink, countryCode, phone]
  );

  const qrColors =
    qrColorPreset === 'ink'
      ? { fg: '#140E24', fgEnd: undefined, useGrad: false }
      : qrColorPreset === 'violet'
        ? { fg: '#7C3AED', fgEnd: '#4C1D95', useGrad: true }
        : { fg: '#059669', fgEnd: '#047857', useGrad: true };

  const qrRenderOptions: QrRenderOptions = React.useMemo(
    () => ({
      payload: qrPayload,
      templateId: qrFrame === 'plain' ? 'plain' : 'whatsapp',
      cardTitle: qrTitle.trim() || 'Chat on WhatsApp',
      cardSubtitle:
        qrSubtitle.trim() ||
        (e164Phone ? `Scan to message +${e164Phone}` : 'Scan to start chat'),
      fgColor: qrColors.fg,
      fgColorEnd: qrColors.fgEnd,
      useGradient: qrColors.useGrad,
      gradientDirection: 'diagonal',
      bgColor: '#FFFFFF',
      moduleShape: qrModuleShape,
      eyeShape: qrEyeShape,
      ecc: qrShowIcon ? 'H' : 'Q',
      quietZone: true,
      badgeType: qrShowIcon ? 'icon' : 'none',
      badgeIconId: 'whatsapp',
      badgeEmoji: '',
      badgeImageUrl: null,
      showAttribution: qrShowAttribution,
      scale: 2,
    }),
    [
      qrPayload,
      qrFrame,
      qrTitle,
      qrSubtitle,
      e164Phone,
      qrColors.fg,
      qrColors.fgEnd,
      qrColors.useGrad,
      qrModuleShape,
      qrEyeShape,
      qrShowIcon,
      qrShowAttribution,
    ]
  );

  React.useEffect(() => {
    let cancelled = false;
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    renderQrCardToCanvas(canvas, qrRenderOptions).catch(() => {
      if (!cancelled) {
        // Ignore transient encoding edge cases
      }
    });

    return () => {
      cancelled = true;
    };
  }, [qrRenderOptions]);

  const handleFormat = (kind: WhatsAppFormatKind) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : message.length;
    const end = el ? el.selectionEnd : message.length;
    const { nextText, nextCursorStart, nextCursorEnd } = applyWhatsAppFormatting(
      message,
      start,
      end,
      kind
    );
    setMessage(nextText);
    window.requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(nextCursorStart, nextCursorEnd);
    });
  };

  const handleCopy = async (text: string, which: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadPng = async () => {
    const offscreen = document.createElement('canvas');
    await renderQrCardToCanvas(offscreen, { ...qrRenderOptions, scale: 3 });
    const a = document.createElement('a');
    a.href = offscreen.toDataURL('image/png');
    a.download = `whatsapp-qr-${e164Phone || 'link'}-3x.png`;
    a.click();
  };

  const handleDownloadSvg = async () => {
    const svg = await renderQrCardToSvg(qrRenderOptions);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-qr-${e164Phone || 'link'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Number, Message Formatter & Website Button Snippet */}
      <div className="space-y-6 lg:col-span-7">
        {/* 1. Number & Message Card */}
        <div className="rounded-[22px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-brand-deep uppercase">
              1. WHATSAPP NUMBER &amp; FORMATTED MESSAGE
            </span>
            <span className="font-mono text-[10px] font-semibold text-muted">
              {shortDisplayUrl}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label
                htmlFor="wa-country"
                className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
              >
                Country Code
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs font-bold text-muted">
                  +
                </span>
                <StudioInput
                  id="wa-country"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="91"
                  className="pl-7 font-mono text-xs font-semibold"
                />
              </div>
            </div>

            <div className="sm:col-span-9">
              <label
                htmlFor="wa-phone"
                className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
              >
                WhatsApp Phone Number
              </label>
              <StudioInput
                id="wa-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXX XXXXX"
              />
            </div>
          </div>

          {/* Quick Message Presets */}
          <div className="mt-5">
            <span className="mb-2 block font-mono text-[10px] font-bold tracking-[0.08em] text-muted uppercase">
              Quick Business Templates
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WHATSAPP_MESSAGE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setMessage(preset.message)}
                  className="cursor-pointer rounded-full border border-hairline bg-alabaster px-3 py-1 font-mono text-[11px] font-semibold text-charcoal transition-colors hover:border-brand/50 hover:bg-lilac hover:text-brand-deep"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Formatting Toolbar + Message Box */}
          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="wa-message"
                className="font-mono text-[11px] font-bold text-charcoal uppercase"
              >
                Pre-Filled Message
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { kind: 'bold', label: 'B', title: 'Bold (*text*)', cls: 'font-bold' },
                    { kind: 'italic', label: 'I', title: 'Italic (_text_)', cls: 'italic font-serif' },
                    { kind: 'strike', label: 'S', title: 'Strikethrough (~text~)', cls: 'line-through' },
                    { kind: 'mono', label: '</>', title: 'Monospace (`code`)', cls: 'font-mono text-[10px]' },
                    { kind: 'bullet', label: 'List', title: 'Bullet list (- item)', cls: 'font-mono text-[10px]' },
                    { kind: 'quote', label: 'Quote', title: 'Block quote (> text)', cls: 'font-mono text-[10px]' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.kind}
                    type="button"
                    title={btn.title}
                    onClick={() => handleFormat(btn.kind)}
                    className={cn(
                      'inline-flex h-7 cursor-pointer items-center justify-center rounded-[8px] border border-hairline bg-alabaster px-2 text-xs text-ink transition-colors hover:border-brand hover:bg-lilac hover:text-brand-deep',
                      btn.cls
                    )}
                  >
                    {btn.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setMessage('')}
                  className="inline-flex h-7 cursor-pointer items-center justify-center rounded-[8px] border border-hairline bg-pure px-2 font-mono text-[10px] font-semibold text-muted transition-colors hover:text-ink"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              id="wa-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your pre-filled message. Select any text and use the formatting buttons above..."
              className="w-full rounded-[12px] border border-hairline bg-alabaster px-3.5 py-2.5 font-mono text-[13px] text-ink placeholder:text-muted focus:border-brand focus:bg-pure focus:outline-none"
            />
          </div>

          {/* Generated wa.me Link Output */}
          <div className="mt-5 rounded-[16px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.08em] text-[var(--swb-mint)] uppercase">
                YOUR WHATSAPP LINK
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(waLink, 'link')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--swb-mint-border)] bg-pure px-3 py-1 font-mono text-[10px] font-bold text-[var(--swb-mint)] transition-colors hover:bg-[var(--swb-live-bg)]"
                >
                  {copiedKey === 'link' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  {copiedKey === 'link' ? 'Copied' : 'Copy Link'}
                </button>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--swb-mint)] px-3 py-1 font-mono text-[10px] font-bold text-pure transition-opacity hover:opacity-90"
                >
                  Open Chat
                  <ArrowUpRightIcon size={14} />
                </a>
              </div>
            </div>
            <p className="mt-2 break-all font-mono text-xs text-ink">{waLink}</p>
          </div>
        </div>

        {/* 2. Copyable Website Button Code */}
        <div className="rounded-[22px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
            <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-brand-deep uppercase">
              2. COPYABLE WEBSITE BUTTON CODE
            </span>
            <SegmentedTabs
              layoutId="wa-code-framework"
              value={codeFramework}
              onValueChange={(v) => setCodeFramework(v as 'html' | 'react')}
              options={[
                { value: 'html', label: 'HTML' },
                { value: 'react', label: 'React JSX' },
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wa-btn-label"
                className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
              >
                Button Text
              </label>
              <StudioInput
                id="wa-btn-label"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                placeholder="Chat on WhatsApp"
              />
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                Button Style
              </span>
              <div className="flex gap-2">
                {(['emerald', 'dark', 'outline'] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => setButtonTheme(theme)}
                    className={cn(
                      'flex-1 cursor-pointer rounded-[12px] border py-2.5 font-mono text-[11px] font-bold uppercase transition-colors',
                      buttonTheme === theme
                        ? 'border-brand bg-lilac text-brand-deep'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                    )}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Button Preview */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-hairline bg-alabaster px-4 py-3.5">
            <span className="font-mono text-[10px] font-bold text-muted uppercase">Preview</span>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5',
                buttonTheme === 'emerald'
                  ? 'border-[var(--swb-mint)] bg-[var(--swb-mint)] text-pure'
                  : buttonTheme === 'dark'
                    ? 'border-ink bg-ink text-alabaster'
                    : 'border-[var(--swb-mint-border)] bg-pure text-[var(--swb-mint)]'
              )}
            >
              <WhatsAppIcon size={16} />
              <span>{buttonLabel.trim() || 'Chat on WhatsApp'}</span>
            </a>
          </div>

          <div className="relative mt-4">
            <pre className="max-h-44 overflow-auto rounded-[14px] border border-hairline-dark bg-ink p-4 font-mono text-xs leading-relaxed text-alabaster">
              <code>{buttonSnippet}</code>
            </pre>
            <button
              type="button"
              onClick={() => handleCopy(buttonSnippet, 'code')}
              className="absolute top-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline-dark bg-ink-elevated px-3 py-1 font-mono text-[10px] font-bold text-alabaster transition-colors hover:border-brand-soft"
            >
              {copiedKey === 'code' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              {copiedKey === 'code' ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Live Chat Preview + Instant QR Code */}
      <div className="space-y-6 lg:col-span-5 lg:sticky lg:top-8">
        {/* Live WhatsApp Chat Preview */}
        <div className="overflow-hidden rounded-[22px] border border-hairline bg-pure shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-pure">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pure/15">
                <WhatsAppIcon size={18} />
              </div>
              <div>
                <div className="font-sans text-xs font-bold">+{e164Phone || 'WhatsApp'}</div>
                <div className="font-mono text-[10px] text-pure/80">{shortDisplayUrl}</div>
              </div>
            </div>
            <span className="rounded-full bg-pure/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase">
              LIVE PREVIEW
            </span>
          </div>

          <div className="bg-[#EFEAE2] p-4 sm:p-5">
            <div className="ml-auto max-w-[90%] rounded-[14px] rounded-tr-[4px] bg-[#D9FDD3] px-3.5 py-2.5 shadow-xs">
              <WhatsAppFormattedPreview message={message} />
              <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[9px] text-[#554B66]">
                <span>Now</span>
                <CheckIcon size={14} className="text-[#0284C7]" />
              </div>
            </div>
          </div>
        </div>

        {/* Instant QR Code */}
        <div className="rounded-[22px] border border-hairline bg-pure p-5 text-center shadow-[var(--shadow-subtle)] sm:p-6">
          <div className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            INSTANT WHATSAPP QR CODE
          </div>
          <p className="mt-1 text-xs text-charcoal">
            Scan to open WhatsApp with your pre-filled message
          </p>

          <div className="mx-auto mt-4 flex w-full max-w-[300px] items-center justify-center">
            <canvas
              ref={qrCanvasRef}
              aria-label="WhatsApp QR code card preview"
              className="h-auto w-full rounded-[18px] shadow-[var(--shadow-subtle)]"
            />
          </div>

          {/* QR Customization Options */}
          <div className="mt-5 space-y-3 border-t border-hairline pt-4 text-left">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setQrFrame((prev) => (prev === 'card' ? 'plain' : 'card'))}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-2.5 py-2 font-mono text-[10px] font-bold uppercase transition-colors',
                  qrFrame === 'card'
                    ? 'border-brand bg-lilac text-brand-deep'
                    : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                )}
              >
                {qrFrame === 'card' ? 'Layout: Card' : 'Layout: QR Only'}
              </button>

              <button
                type="button"
                onClick={() => setQrShowIcon((prev) => !prev)}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-2.5 py-2 font-mono text-[10px] font-bold uppercase transition-colors',
                  qrShowIcon
                    ? 'border-brand bg-lilac text-brand-deep'
                    : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                )}
              >
                {qrShowIcon ? 'Center: Icon On' : 'Center: No Icon'}
              </button>

              <button
                type="button"
                onClick={() => setQrIncludeMsg((prev) => !prev)}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-2.5 py-2 font-mono text-[10px] font-bold uppercase transition-colors',
                  qrIncludeMsg
                    ? 'border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] text-[var(--swb-mint)]'
                    : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                )}
              >
                {qrIncludeMsg ? 'QR: With Message' : 'QR: Number Only'}
              </button>

              <button
                type="button"
                onClick={() => setQrShowAttribution((prev) => !prev)}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-2.5 py-2 font-mono text-[10px] font-bold uppercase transition-colors',
                  qrShowAttribution
                    ? 'border-brand bg-lilac text-brand-deep'
                    : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                )}
              >
                {qrShowAttribution ? 'Footer: On' : 'Footer: Off'}
              </button>
            </div>

            {qrFrame === 'card' && (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={qrTitle}
                  onChange={(e) => setQrTitle(e.target.value)}
                  placeholder="Chat on WhatsApp"
                  aria-label="QR Card Title"
                  className="h-9 rounded-[10px] border border-hairline bg-alabaster px-3 text-xs text-ink placeholder:text-muted focus:border-brand focus:bg-pure focus:outline-none"
                />
                <input
                  type="text"
                  value={qrSubtitle}
                  onChange={(e) => setQrSubtitle(e.target.value)}
                  placeholder={e164Phone ? `Scan to message +${e164Phone}` : 'Subtitle (optional)'}
                  aria-label="QR Card Subtitle"
                  className="h-9 rounded-[10px] border border-hairline bg-alabaster px-3 text-xs text-ink placeholder:text-muted focus:border-brand focus:bg-pure focus:outline-none"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'emerald', label: 'Green', dot: 'bg-[#059669]' },
                    { id: 'ink', label: 'Ink', dot: 'bg-[#140E24]' },
                    { id: 'violet', label: 'Violet', dot: 'bg-[#7C3AED]' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setQrColorPreset(c.id)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors',
                      qrColorPreset === c.id
                        ? 'border-ink bg-ink text-alabaster'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40'
                    )}
                  >
                    <span className={cn('h-2 w-2 rounded-full', c.dot)} />
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                {(['rounded', 'dots', 'square'] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => {
                      setQrModuleShape(shape);
                      setQrEyeShape(shape === 'dots' ? 'circle' : shape);
                    }}
                    className={cn(
                      'cursor-pointer rounded-[8px] border px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors',
                      qrModuleShape === shape
                        ? 'border-brand bg-lilac text-brand-deep'
                        : 'border-hairline bg-alabaster text-muted hover:text-ink'
                    )}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <StudioButton type="button" variant="ink" size="sm" onClick={handleDownloadPng}>
              <DownloadIcon size={14} />
              Download PNG
            </StudioButton>
            <StudioButton type="button" variant="outline" size="sm" onClick={handleDownloadSvg}>
              <DownloadIcon size={14} />
              Download SVG
            </StudioButton>
          </div>
        </div>
      </div>
    </div>
  );
}
