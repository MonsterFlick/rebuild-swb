'use client';

import * as React from 'react';
import QRCode from 'qrcode';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { StudioButton } from '@/components/studio/StudioButton';
import { StudioInput, StudioTextarea } from '@/components/studio/StudioControls';
import {
  AlertTriangleIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  TrashIcon,
  UploadIcon,
} from '@/components/icons';
import {
  formatEmailSmsPayload,
  formatVCardPayload,
  formatWifiPayload,
  getContrastRatio,
} from '@/tools/qr-utils';
import { cn } from '@/lib/utils';

type InputMode = 'url' | 'wifi' | 'vcard' | 'message';
type EccLevel = 'L' | 'M' | 'Q' | 'H';
type QrSize = 256 | 512 | 1024;

const PALETTE_PRESETS = [
  { name: 'Classic Ink', fg: '#140E24', bg: '#FFFFFF' },
  { name: 'SoWeBuild Violet', fg: '#6D28D9', bg: '#FAF8F5' },
  { name: 'Deep Aubergine', fg: '#FAF8F5', bg: '#140E24' },
] as const;

export function QrMakerTool() {
  const [mode, setMode] = React.useState<InputMode>('url');

  // Mode payloads
  const [urlText, setUrlText] = React.useState('https://sowebuild.in');
  const [wifiSsid, setWifiSsid] = React.useState('SoWeBuild-Studio');
  const [wifiPassword, setWifiPassword] = React.useState('');
  const [wifiEncryption, setWifiEncryption] = React.useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  const [vName, setVName] = React.useState('Om Thakur');
  const [vOrg, setVOrg] = React.useState('SoWeBuild');
  const [vPhone, setVPhone] = React.useState('+91 75886 66776');
  const [vEmail, setVEmail] = React.useState('sowebuild.in@gmail.com');
  const [vSite, setVSite] = React.useState('https://sowebuild.in');

  const [msgKind, setMsgKind] = React.useState<'email' | 'sms'>('email');
  const [msgRecipient, setMsgRecipient] = React.useState('sowebuild.in@gmail.com');
  const [msgSubject, setMsgSubject] = React.useState('Project Inquiry');
  const [msgBody, setMsgBody] = React.useState('Hi SoWeBuild, let us discuss a build.');

  // Style options
  const [fgColor, setFgColor] = React.useState('#140E24');
  const [bgColor, setBgColor] = React.useState('#FFFFFF');
  const [size, setSize] = React.useState<QrSize>(512);
  const [quietZone, setQuietZone] = React.useState(true);
  const [ecc, setEcc] = React.useState<EccLevel>('M');
  const [logoDataUrl, setLogoDataUrl] = React.useState<string | null>(null);

  const [copied, setCopied] = React.useState(false);
  const [renderError, setRenderError] = React.useState<string | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const payload = React.useMemo(() => {
    switch (mode) {
      case 'wifi':
        return wifiSsid.trim()
          ? formatWifiPayload({
              ssid: wifiSsid,
              password: wifiPassword,
              encryption: wifiEncryption,
            })
          : 'WIFI:T:WPA;S:Network;P:;;';
      case 'vcard':
        return formatVCardPayload({
          fullName: vName || 'Contact',
          organization: vOrg,
          phone: vPhone,
          email: vEmail,
          website: vSite,
        });
      case 'message':
        return formatEmailSmsPayload({
          kind: msgKind,
          recipient: msgRecipient || 'hello@example.com',
          subject: msgSubject,
          body: msgBody,
        });
      case 'url':
      default:
        return urlText.trim() || 'https://sowebuild.in';
    }
  }, [
    mode,
    urlText,
    wifiSsid,
    wifiPassword,
    wifiEncryption,
    vName,
    vOrg,
    vPhone,
    vEmail,
    vSite,
    msgKind,
    msgRecipient,
    msgSubject,
    msgBody,
  ]);

  const effectiveEcc: EccLevel = logoDataUrl ? 'H' : ecc;
  const contrastRatio = React.useMemo(
    () => getContrastRatio(fgColor, bgColor),
    [fgColor, bgColor]
  );
  const lowContrast = contrastRatio < 3.5;

  // Render live canvas preview (with optional centered logo crop)
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const render = async () => {
      try {
        setRenderError(null);
        await QRCode.toCanvas(canvas, payload, {
          width: size,
          margin: quietZone ? 3 : 0,
          errorCorrectionLevel: effectiveEcc,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });

        if (logoDataUrl && !cancelled) {
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const img = new Image();
          img.onload = () => {
            if (cancelled) return;
            const logoBox = Math.round(size * 0.2);
            const pad = Math.round(logoBox * 0.14);
            const totalBox = logoBox + pad * 2;
            const x = Math.round((size - totalBox) / 2);
            const y = Math.round((size - totalBox) / 2);
            const radius = Math.round(totalBox * 0.22);

            ctx.save();
            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(x, y, totalBox, totalBox, radius);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(x + pad, y + pad, logoBox, logoBox, Math.round(radius * 0.7));
            ctx.clip();
            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, x + pad, y + pad, logoBox, logoBox);
            ctx.restore();
          };
          img.src = logoDataUrl;
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to encode QR payload.');
        }
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [payload, size, quietZone, effectiveEcc, fgColor, bgColor, logoDataUrl]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoDataUrl(reader.result);
        setEcc('H');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `sowebuild-qr-${mode}-${size}px.png`;
    a.click();
  };

  const handleCopyPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ClipboardItem === 'undefined') return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // Clipboard permission denied
      }
    }, 'image/png');
  };

  const handleDownloadSvg = async () => {
    try {
      const svg = await QRCode.toString(payload, {
        type: 'svg',
        width: size,
        margin: quietZone ? 3 : 0,
        errorCorrectionLevel: effectiveEcc,
        color: { dark: fgColor, light: bgColor },
      });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sowebuild-qr-${mode}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setRenderError('Failed to export SVG.');
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left Controls Panel */}
      <div className="space-y-6 lg:col-span-7">
        <div>
          <span className="mb-2 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase">
            Input Type
          </span>
          <SegmentedTabs
            layoutId="qr-input-mode"
            value={mode}
            onValueChange={(v) => setMode(v as InputMode)}
            options={[
              { value: 'url', label: 'URL / Text' },
              { value: 'wifi', label: 'Wi-Fi' },
              { value: 'vcard', label: 'vCard' },
              { value: 'message', label: 'Email / SMS' },
            ]}
          />
        </div>

        {/* Mode-Specific Inputs */}
        <div className="rounded-[18px] border border-hairline bg-alabaster p-5">
          {mode === 'url' && (
            <div>
              <label
                htmlFor="qr-url-input"
                className="mb-1.5 block font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase"
              >
                Destination URL or Text
              </label>
              <StudioTextarea
                id="qr-url-input"
                rows={3}
                value={urlText}
                onChange={(e) => setUrlText(e.target.value)}
                placeholder="https://sowebuild.in"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    Network SSID
                  </label>
                  <StudioInput
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="MyOfficeWiFi"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    Password
                  </label>
                  <StudioInput
                    value={wifiPassword}
                    disabled={wifiEncryption === 'nopass'}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    placeholder="Wi-Fi password"
                  />
                </div>
              </div>
              <div>
                <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Encryption
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['WPA', 'WEP', 'nopass'] as const).map((enc) => (
                    <button
                      key={enc}
                      type="button"
                      onClick={() => setWifiEncryption(enc)}
                      className={cn(
                        'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold',
                        wifiEncryption === enc
                          ? 'border-ink bg-ink text-alabaster'
                          : 'border-hairline bg-pure text-charcoal'
                      )}
                    >
                      {enc === 'nopass' ? 'None (Open)' : enc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'vcard' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Full Name
                </label>
                <StudioInput value={vName} onChange={(e) => setVName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Company / Studio
                </label>
                <StudioInput value={vOrg} onChange={(e) => setVOrg(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Phone
                </label>
                <StudioInput value={vPhone} onChange={(e) => setVPhone(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Email
                </label>
                <StudioInput value={vEmail} onChange={(e) => setVEmail(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Website
                </label>
                <StudioInput value={vSite} onChange={(e) => setVSite(e.target.value)} />
              </div>
            </div>
          )}

          {mode === 'message' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                {(['email', 'sms'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMsgKind(k)}
                    className={cn(
                      'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold uppercase',
                      msgKind === k
                        ? 'border-ink bg-ink text-alabaster'
                        : 'border-hairline bg-pure text-charcoal'
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    {msgKind === 'email' ? 'Recipient Email' : 'Phone Number'}
                  </label>
                  <StudioInput
                    value={msgRecipient}
                    onChange={(e) => setMsgRecipient(e.target.value)}
                  />
                </div>
                {msgKind === 'email' && (
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                      Subject
                    </label>
                    <StudioInput
                      value={msgSubject}
                      onChange={(e) => setMsgSubject(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Message Body
                </label>
                <StudioTextarea
                  rows={2}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Brand & Custom Colors */}
        <div className="space-y-4 rounded-[18px] border border-hairline bg-alabaster p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-charcoal uppercase">
              Palette &amp; Contrast
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PALETTE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setFgColor(preset.fg);
                    setBgColor(preset.bg);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-pure px-3 py-1 text-[11px] font-semibold text-ink hover:border-brand/50"
                >
                  <span
                    className="h-3 w-3 rounded-full border border-hairline"
                    style={{ backgroundColor: preset.fg }}
                  />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center justify-between rounded-[12px] border border-hairline bg-pure px-3.5 py-2.5 text-xs font-semibold text-ink">
              <span>Foreground</span>
              <span className="flex items-center gap-2 font-mono text-muted">
                {fgColor.toUpperCase()}
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </span>
            </label>
            <label className="flex items-center justify-between rounded-[12px] border border-hairline bg-pure px-3.5 py-2.5 text-xs font-semibold text-ink">
              <span>Background</span>
              <span className="flex items-center gap-2 font-mono text-muted">
                {bgColor.toUpperCase()}
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </span>
            </label>
          </div>

          {lowContrast && (
            <div className="flex items-center gap-2 rounded-[12px] border border-[#FDE68A] bg-[var(--swb-warning-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--swb-warning)]">
              <AlertTriangleIcon size={16} />
              <span>
                Low scan contrast ({contrastRatio}:1). Pick darker foreground or lighter background
                for reliable camera scanning.
              </span>
            </div>
          )}
        </div>

        {/* Geometry, ECC & Optional Center Logo */}
        <div className="grid gap-4 rounded-[18px] border border-hairline bg-alabaster p-5 sm:grid-cols-2">
          <div>
            <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
              Export Size
            </span>
            <div className="flex gap-1.5">
              {([256, 512, 1024] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 font-mono text-xs font-semibold',
                    size === s
                      ? 'border-ink bg-ink text-alabaster'
                      : 'border-hairline bg-pure text-charcoal'
                  )}
                >
                  {s}px
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
              Error Correction {logoDataUrl ? '(Auto H)' : ''}
            </span>
            <div className="flex gap-1.5">
              {(['L', 'M', 'Q', 'H'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  disabled={Boolean(logoDataUrl) && level !== 'H'}
                  onClick={() => setEcc(level)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 font-mono text-xs font-semibold disabled:opacity-40',
                    effectiveEcc === level
                      ? 'border-brand-deep bg-brand-deep text-pure'
                      : 'border-hairline bg-pure text-charcoal'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-pure px-3.5 py-2.5">
            <span className="text-xs font-semibold text-ink">Quiet Zone Margin</span>
            <button
              type="button"
              role="switch"
              aria-checked={quietZone}
              onClick={() => setQuietZone((v) => !v)}
              className={cn(
                'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
                quietZone ? 'bg-brand-deep' : 'bg-hairline'
              )}
            >
              <span
                className={cn(
                  'block h-5 w-5 rounded-full bg-pure transition-transform',
                  quietZone ? 'translate-x-5.5' : 'translate-x-0.5'
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-[12px] border border-hairline bg-pure px-3.5 py-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <span className="text-xs font-semibold text-ink">Center Logo</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-[11px] font-bold text-brand-deep hover:bg-lilac-hover"
              >
                <UploadIcon size={14} />
                {logoDataUrl ? 'Swap' : 'Upload'}
              </button>
              {logoDataUrl && (
                <button
                  type="button"
                  aria-label="Remove logo"
                  onClick={() => setLogoDataUrl(null)}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-hairline text-muted hover:text-[var(--swb-danger)]"
                >
                  <TrashIcon size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sticky Live Preview Panel */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <div className="rounded-[20px] border border-hairline bg-alabaster p-6 text-center">
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <span>LIVE PREVIEW</span>
            <span>
              {size}×{size} · ECC {effectiveEcc}
            </span>
          </div>

          <div className="my-6 flex items-center justify-center rounded-[18px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)]">
            {renderError ? (
              <p className="text-xs font-medium text-[var(--swb-danger)]">{renderError}</p>
            ) : (
              <canvas
                ref={canvasRef}
                className="h-auto max-h-[260px] w-full max-w-[260px] rounded-[10px]"
              />
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex gap-2.5">
              <StudioButton
                type="button"
                variant="ink"
                className="flex-1"
                onClick={handleDownloadPng}
              >
                <DownloadIcon size={16} />
                Download PNG
              </StudioButton>
              <StudioButton
                type="button"
                variant="outline"
                onClick={handleCopyPng}
                aria-label="Copy PNG"
              >
                {copied ? (
                  <>
                    <CheckIcon size={16} className="text-[var(--swb-mint)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon size={16} />
                    Copy
                  </>
                )}
              </StudioButton>
            </div>
            <StudioButton
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleDownloadSvg}
            >
              <DownloadIcon size={16} />
              Download Vector SVG
            </StudioButton>
            {logoDataUrl && (
              <p className="font-mono text-[10px] text-muted">
                Note: Center logo overlays are composited in PNG exports.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
