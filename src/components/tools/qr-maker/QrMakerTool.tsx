'use client';

import * as React from 'react';
import Link from 'next/link';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { StudioButton } from '@/components/studio/StudioButton';
import { StudioInput, StudioTextarea } from '@/components/studio/StudioControls';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  TrashIcon,
  UploadIcon,
} from '@/components/icons';
import {
  formatEmailSmsPayload,
  formatGoogleReviewPayload,
  formatLocationPayload,
  formatVCardPayload,
  formatWifiPayload,
  getContrastRatio,
} from '@/tools/qr-utils';
import {
  QR_BADGE_ICONS,
  QR_EMOJI_PRESETS,
  QR_PALETTES,
  QR_TEMPLATES,
  type QrBadgeIconId,
  type QrBadgeType,
  type QrEyeShape,
  type QrModuleShape,
  type QrTemplateDef,
  type QrTemplateId,
} from '@/tools/qr-templates';
import {
  renderQrCardToCanvas,
  renderQrCardToSvg,
  type QrEccLevel,
  type QrGradientDirection,
  type QrRenderOptions,
} from '@/tools/qr-renderer';
import { cn } from '@/lib/utils';

type InputMode = 'url' | 'review' | 'location' | 'wifi' | 'vcard' | 'message';
type EditorPanel = 'content' | 'badge' | 'style';

function TemplateMiniPreview({ tpl }: { tpl: QrTemplateDef }) {
  const isDark = tpl.id === 'dark-studio';
  const isPlain = tpl.id === 'plain';

  return (
    <div
      className={cn(
        'relative flex h-[62px] w-full flex-col items-center justify-between overflow-hidden rounded-[10px] border p-2',
        isDark ? 'border-hairline-dark bg-ink' : 'border-hairline bg-pure'
      )}
    >
      {tpl.id === 'google-review' && (
        <div className="absolute inset-x-0 top-0 flex h-[3px]">
          <span className="flex-1 bg-[#4285F4]" />
          <span className="flex-1 bg-[#EA4335]" />
          <span className="flex-1 bg-[#FBBC05]" />
          <span className="flex-1 bg-[#34A853]" />
        </div>
      )}

      {!isPlain ? (
        <div className="flex w-full flex-col items-center gap-0.5 pt-0.5">
          <div
            className="h-1.5 w-8 rounded-full"
            style={{ backgroundColor: tpl.swatchAccent, opacity: 0.85 }}
          />
          <div
            className={cn(
              'h-1 w-11 rounded-full',
              isDark ? 'bg-alabaster/25' : 'bg-ink/15'
            )}
          />
        </div>
      ) : (
        <div className="h-1" />
      )}

      {/* Crisp Mini QR Grid Representation */}
      <div
        className={cn(
          'grid grid-cols-3 gap-[2px] rounded-[5px] border p-1',
          isDark ? 'border-hairline-dark bg-ink-elevated' : 'border-hairline bg-alabaster'
        )}
      >
        {[1, 0, 1, 0, 1, 0, 1, 1, 1].map((bit, i) => (
          <span
            key={i}
            className="h-[5px] w-[5px] rounded-[1px]"
            style={{
              backgroundColor: bit
                ? isDark
                  ? '#FAF8F5'
                  : tpl.swatchAccent
                : 'transparent',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function QrMakerTool() {
  const [templateId, setTemplateId] = React.useState<QrTemplateId>('apple-minimal');
  const [editorPanel, setEditorPanel] = React.useState<EditorPanel>('content');
  const [mode, setMode] = React.useState<InputMode>('url');

  // Card text
  const [cardTitle, setCardTitle] = React.useState('Scan to Open');
  const [cardSubtitle, setCardSubtitle] = React.useState('Point your camera to launch instantly');
  const [showAttribution, setShowAttribution] = React.useState(true);

  // Mode payloads
  const [urlText, setUrlText] = React.useState('https://sowebuild.in');
  const [reviewInput, setReviewInput] = React.useState('ChIJN1t_tDeuEmsRUsoyG83frY4');
  const [locationInput, setLocationInput] = React.useState('Mumbai, Maharashtra, India');

  const [wifiSsid, setWifiSsid] = React.useState('SoWeBuild-Studio');
  const [wifiPassword, setWifiPassword] = React.useState('studio2026');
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

  // Style & Geometry
  const [fgColor, setFgColor] = React.useState('#140E24');
  const [fgColorEnd, setFgColorEnd] = React.useState('#4C1D95');
  const [useGradient, setUseGradient] = React.useState(false);
  const [gradientDirection, setGradientDirection] = React.useState<QrGradientDirection>('diagonal');
  const [bgColor, setBgColor] = React.useState('#FFFFFF');
  const [moduleShape, setModuleShape] = React.useState<QrModuleShape>('rounded');
  const [eyeShape, setEyeShape] = React.useState<QrEyeShape>('rounded');
  const [quietZone, setQuietZone] = React.useState(true);
  const [ecc, setEcc] = React.useState<QrEccLevel>('M');
  const [exportScale, setExportScale] = React.useState<1 | 2 | 3>(2);

  // Center Badge (Icon / Emoji / Image)
  const [badgeType, setBadgeType] = React.useState<QrBadgeType>('icon');
  const [badgeIconId, setBadgeIconId] = React.useState<QrBadgeIconId>('globe');
  const [badgeEmoji, setBadgeEmoji] = React.useState('⭐');
  const [badgeImageUrl, setBadgeImageUrl] = React.useState<string | null>(null);

  const [copied, setCopied] = React.useState(false);
  const [renderError, setRenderError] = React.useState<string | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const applyTemplate = (tpl: QrTemplateDef) => {
    setTemplateId(tpl.id);
    setMode(tpl.suggestedMode);
    setCardTitle(tpl.defaultTitle);
    setCardSubtitle(tpl.defaultSubtitle);
    setFgColor(tpl.qrFg);
    setBgColor(tpl.qrBg);
    if (tpl.qrFgEnd) {
      setFgColorEnd(tpl.qrFgEnd);
      setUseGradient(true);
    } else {
      setUseGradient(false);
    }
    setModuleShape(tpl.suggestedModule);
    setEyeShape(tpl.suggestedEye);

    if (tpl.id === 'plain') {
      setBadgeType('none');
    } else {
      setBadgeType('icon');
      setBadgeIconId(tpl.suggestedIcon);
      setEcc('H');
    }
  };

  const payload = React.useMemo(() => {
    switch (mode) {
      case 'review':
        return formatGoogleReviewPayload(reviewInput);
      case 'location':
        return formatLocationPayload(locationInput);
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
    reviewInput,
    locationInput,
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

  const wifiLabel = React.useMemo(() => {
    if (templateId !== 'wifi-guest' || !wifiSsid.trim()) return undefined;
    if (wifiEncryption === 'nopass' || !wifiPassword.trim()) return `SSID: ${wifiSsid.trim()} · Open`;
    return `SSID: ${wifiSsid.trim()} · Pass: ${wifiPassword.trim()}`;
  }, [templateId, wifiSsid, wifiPassword, wifiEncryption]);

  const effectiveEcc: QrEccLevel = badgeType !== 'none' ? 'H' : ecc;
  const contrastRatio = React.useMemo(
    () => getContrastRatio(fgColor, bgColor),
    [fgColor, bgColor]
  );
  const lowContrast = contrastRatio < 3.2;

  const renderOptions: QrRenderOptions = React.useMemo(
    () => ({
      payload,
      templateId,
      cardTitle,
      cardSubtitle,
      wifiLabel,
      fgColor,
      fgColorEnd,
      useGradient,
      gradientDirection,
      bgColor,
      moduleShape,
      eyeShape,
      ecc: effectiveEcc,
      quietZone,
      badgeType,
      badgeIconId,
      badgeEmoji,
      badgeImageUrl,
      showAttribution,
      scale: exportScale,
    }),
    [
      payload,
      templateId,
      cardTitle,
      cardSubtitle,
      wifiLabel,
      fgColor,
      fgColorEnd,
      useGradient,
      gradientDirection,
      bgColor,
      moduleShape,
      eyeShape,
      effectiveEcc,
      quietZone,
      badgeType,
      badgeIconId,
      badgeEmoji,
      badgeImageUrl,
      showAttribution,
      exportScale,
    ]
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    renderQrCardToCanvas(canvas, renderOptions)
      .then(() => {
        if (!cancelled) setRenderError(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to render QR card.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [renderOptions]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBadgeImageUrl(reader.result);
        setBadgeType('image');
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
    a.download = `sowebuild-qr-${templateId}-${exportScale}x.png`;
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

  const handleDownloadSvg = () => {
    try {
      const svg = renderQrCardToSvg(renderOptions);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sowebuild-qr-${templateId}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setRenderError('Failed to export SVG.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Full-Width Template Picker Bar */}
      <div className="rounded-[22px] border border-hairline bg-pure p-4 shadow-[var(--shadow-subtle)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-ink uppercase">
            Choose Card Template
          </span>
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">
            Click a template to auto-style QR, icon &amp; layout
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {QR_TEMPLATES.map((tpl) => {
            const active = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={cn(
                  'group flex cursor-pointer flex-col gap-2 rounded-[14px] border p-2 text-left transition-all',
                  active
                    ? 'border-brand bg-lilac/80 shadow-[var(--shadow-subtle)]'
                    : 'border-hairline bg-alabaster hover:border-brand/45 hover:bg-pure'
                )}
              >
                <TemplateMiniPreview tpl={tpl} />
                <div className="px-0.5">
                  <div className="truncate font-sans text-xs font-bold text-ink">{tpl.name}</div>
                  <div className="font-mono text-[9px] font-semibold text-muted uppercase">
                    {tpl.badgeText}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Studio Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Compact Tabbed Inspector */}
        <div className="rounded-[22px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] sm:p-6 lg:col-span-7 xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <SegmentedTabs
              layoutId="qr-editor-panel"
              value={editorPanel}
              onValueChange={(v) => setEditorPanel(v as EditorPanel)}
              options={[
                { value: 'content', label: '1. Content & Text' },
                { value: 'badge', label: '2. Icon / Emoji / Logo' },
                { value: 'style', label: '3. Shapes & Colors' },
              ]}
            />
            <span className="font-mono text-[10px] font-bold text-brand-deep uppercase">
              ECC {effectiveEcc}
            </span>
          </div>

          {/* PANEL 1: CONTENT & CARD TEXT */}
          {editorPanel === 'content' && (
            <div className="space-y-5">
              <div>
                <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  QR Payload Type
                </span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {(
                    [
                      { id: 'url', label: 'URL' },
                      { id: 'review', label: 'Google Review' },
                      { id: 'location', label: 'Location' },
                      { id: 'wifi', label: 'Wi-Fi' },
                      { id: 'vcard', label: 'vCard' },
                      { id: 'message', label: 'Email/SMS' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      className={cn(
                        'cursor-pointer rounded-[11px] border px-2.5 py-2 font-mono text-[11px] font-bold transition-colors',
                        mode === item.id
                          ? 'border-ink bg-ink text-alabaster'
                          : 'border-hairline bg-alabaster text-charcoal hover:border-brand/45 hover:text-ink'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[16px] border border-hairline bg-alabaster p-4">
                {mode === 'url' && (
                  <div>
                    <label
                      htmlFor="qr-url-input"
                      className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
                    >
                      Destination URL or Text
                    </label>
                    <StudioTextarea
                      id="qr-url-input"
                      rows={2}
                      value={urlText}
                      onChange={(e) => setUrlText(e.target.value)}
                      placeholder={
                        templateId === 'whatsapp'
                          ? 'https://wa.me/917588666776'
                          : templateId === 'instagram'
                            ? 'https://instagram.com/yourhandle'
                            : templateId === 'facebook'
                              ? 'https://facebook.com/yourpage'
                              : templateId === 'youtube'
                                ? 'https://youtube.com/@yourchannel'
                                : 'https://sowebuild.in'
                      }
                    />
                    {templateId === 'whatsapp' && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] px-3.5 py-2.5">
                        <span className="text-xs font-medium text-ink">
                          Need a pre-filled formatted message &amp; website button?
                        </span>
                        <Link
                          href="/tools/whatsapp-link-generator"
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--swb-mint)] hover:underline"
                        >
                          Open WhatsApp Link Generator
                          <ArrowRightIcon size={14} />
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'review' && (
                  <div>
                    <label
                      htmlFor="qr-review-input"
                      className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
                    >
                      Google Review Link or Place ID
                    </label>
                    <StudioInput
                      id="qr-review-input"
                      value={reviewInput}
                      onChange={(e) => setReviewInput(e.target.value)}
                      placeholder="Paste Google review URL or Place ID (e.g. ChIJ...)"
                    />
                    <p className="mt-1.5 font-mono text-[10px] text-muted">
                      Auto-formats Google Place IDs into direct 5-star review links.
                    </p>
                  </div>
                )}

                {mode === 'location' && (
                  <div>
                    <label
                      htmlFor="qr-location-input"
                      className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase"
                    >
                      Address, Coordinates, or Google Maps URL
                    </label>
                    <StudioInput
                      id="qr-location-input"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder="e.g. Bandra West, Mumbai or https://maps.app.goo.gl/..."
                    />
                  </div>
                )}

                {mode === 'wifi' && (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                          Network SSID
                        </label>
                        <StudioInput
                          value={wifiSsid}
                          onChange={(e) => setWifiSsid(e.target.value)}
                          placeholder="MyOfficeWiFi"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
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
                    <div className="flex flex-wrap gap-2">
                      {(['WPA', 'WEP', 'nopass'] as const).map((enc) => (
                        <button
                          key={enc}
                          type="button"
                          onClick={() => setWifiEncryption(enc)}
                          className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-semibold',
                            wifiEncryption === enc
                              ? 'border-ink bg-ink text-alabaster'
                              : 'border-hairline bg-pure text-charcoal'
                          )}
                        >
                          {enc === 'nopass' ? 'Open' : enc}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {mode === 'vcard' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                        Full Name
                      </label>
                      <StudioInput value={vName} onChange={(e) => setVName(e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                        Company
                      </label>
                      <StudioInput value={vOrg} onChange={(e) => setVOrg(e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                        Phone
                      </label>
                      <StudioInput value={vPhone} onChange={(e) => setVPhone(e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                        Email
                      </label>
                      <StudioInput value={vEmail} onChange={(e) => setVEmail(e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                        Website
                      </label>
                      <StudioInput value={vSite} onChange={(e) => setVSite(e.target.value)} />
                    </div>
                  </div>
                )}

                {mode === 'message' && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {(['email', 'sms'] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setMsgKind(k)}
                          className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase',
                            msgKind === k
                              ? 'border-ink bg-ink text-alabaster'
                              : 'border-hairline bg-pure text-charcoal'
                          )}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                          {msgKind === 'email' ? 'Recipient Email' : 'Phone Number'}
                        </label>
                        <StudioInput
                          value={msgRecipient}
                          onChange={(e) => setMsgRecipient(e.target.value)}
                        />
                      </div>
                      {msgKind === 'email' && (
                        <div>
                          <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                            Subject
                          </label>
                          <StudioInput
                            value={msgSubject}
                            onChange={(e) => setMsgSubject(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                    <StudioTextarea
                      rows={2}
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      placeholder="Message body..."
                    />
                  </div>
                )}
              </div>

              {templateId !== 'plain' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                      Card Title
                    </label>
                    <StudioInput
                      value={cardTitle}
                      onChange={(e) => setCardTitle(e.target.value)}
                      placeholder="Review us on Google"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-charcoal uppercase">
                      Card Subtitle
                    </label>
                    <StudioInput
                      value={cardSubtitle}
                      onChange={(e) => setCardSubtitle(e.target.value)}
                      placeholder="Scan to leave a quick rating"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PANEL 2: CENTER BADGE (ICON / EMOJI / LOGO) */}
          {editorPanel === 'badge' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    { id: 'none', label: 'No Badge' },
                    { id: 'icon', label: 'Vector Icon' },
                    { id: 'emoji', label: 'Emoji' },
                    { id: 'image', label: 'Upload Logo' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBadgeType(opt.id)}
                    className={cn(
                      'cursor-pointer rounded-[12px] border px-3 py-2.5 font-mono text-xs font-bold transition-colors',
                      badgeType === opt.id
                        ? 'border-ink bg-ink text-alabaster'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-brand/50'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {badgeType === 'icon' && (
                <div className="grid grid-cols-4 gap-2.5">
                  {QR_BADGE_ICONS.map((ic) => {
                    const active = badgeIconId === ic.id;
                    return (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => setBadgeIconId(ic.id)}
                        className={cn(
                          'flex cursor-pointer flex-col items-center gap-1.5 rounded-[14px] border p-3.5 transition-colors',
                          active
                            ? 'border-brand bg-lilac text-brand-deep'
                            : 'border-hairline bg-alabaster text-charcoal hover:border-brand/40 hover:bg-pure'
                        )}
                      >
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                          {ic.paths.map((p, idx) => (
                            <path key={idx} d={p} fillRule={ic.fillRule ?? 'nonzero'} />
                          ))}
                        </svg>
                        <span className="font-mono text-[10px] font-bold">{ic.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {badgeType === 'emoji' && (
                <div className="rounded-[16px] border border-hairline bg-alabaster p-4">
                  <span className="mb-2.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    Pick or Type Any Emoji
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {QR_EMOJI_PRESETS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setBadgeEmoji(em)}
                        className={cn(
                          'flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border text-xl transition-colors',
                          badgeEmoji === em
                            ? 'border-brand bg-lilac'
                            : 'border-hairline bg-pure hover:border-brand/40'
                        )}
                      >
                        {em}
                      </button>
                    ))}
                    <StudioInput
                      value={badgeEmoji}
                      maxLength={4}
                      onChange={(e) => setBadgeEmoji(e.target.value)}
                      placeholder="Any"
                      className="h-11 w-20 text-center text-lg"
                    />
                  </div>
                </div>
              )}

              {badgeType === 'image' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-hairline bg-alabaster p-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <div>
                    <div className="font-sans text-sm font-bold text-ink">Custom Center Logo</div>
                    <p className="text-xs text-charcoal">
                      {badgeImageUrl
                        ? 'Logo loaded and centered with ECC H safety.'
                        : 'Upload a PNG, SVG, or JPG brand mark.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-lilac px-4 py-2 font-mono text-xs font-bold text-brand-deep hover:bg-lilac-hover"
                    >
                      <UploadIcon size={14} />
                      {badgeImageUrl ? 'Replace' : 'Upload Logo'}
                    </button>
                    {badgeImageUrl && (
                      <button
                        type="button"
                        aria-label="Remove logo"
                        onClick={() => setBadgeImageUrl(null)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline bg-pure text-muted hover:text-[var(--swb-danger)]"
                      >
                        <TrashIcon size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PANEL 3: SHAPES & COLORS */}
          {editorPanel === 'style' && (
            <div className="space-y-5">
              <div>
                <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                  Quick Color Palettes
                </span>
                <div className="flex flex-wrap gap-2">
                  {QR_PALETTES.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setFgColor(preset.fg);
                        setBgColor(preset.bg);
                        if (preset.fgEnd) {
                          setFgColorEnd(preset.fgEnd);
                          setUseGradient(true);
                        } else {
                          setUseGradient(false);
                        }
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-alabaster px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 hover:bg-pure"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-hairline"
                        style={{ backgroundColor: preset.fg }}
                      />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    Dot Pattern
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['square', 'rounded', 'dots', 'diamond', 'classy', 'bars'] as const).map(
                      (shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => setModuleShape(shape)}
                          className={cn(
                            'cursor-pointer rounded-[10px] border px-2.5 py-2 font-mono text-xs font-semibold capitalize',
                            moduleShape === shape
                              ? 'border-ink bg-ink text-alabaster'
                              : 'border-hairline bg-alabaster text-charcoal'
                          )}
                        >
                          {shape}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                    Corner Eyes
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'square', label: 'Square' },
                        { id: 'rounded', label: 'Rounded' },
                        { id: 'circle', label: 'Circle' },
                        { id: 'leaf', label: 'Leaf' },
                        { id: 'dot-square', label: 'Dot Eye' },
                      ] as const
                    ).map((shape) => (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => setEyeShape(shape.id)}
                        className={cn(
                          'cursor-pointer rounded-[10px] border px-2 py-2 font-mono text-xs font-semibold',
                          eyeShape === shape.id
                            ? 'border-ink bg-ink text-alabaster'
                            : 'border-hairline bg-alabaster text-charcoal'
                        )}
                      >
                        {shape.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clean Color System: Solid vs 2-Color Gradient + Direction */}
              <div className="space-y-3 rounded-[16px] border border-hairline bg-alabaster p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-charcoal uppercase">
                    Color Mode
                  </span>
                  <div className="inline-flex rounded-full border border-hairline bg-pure p-0.5">
                    <button
                      type="button"
                      onClick={() => setUseGradient(false)}
                      className={cn(
                        'cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors',
                        !useGradient ? 'bg-ink text-alabaster' : 'text-charcoal hover:text-ink'
                      )}
                    >
                      Solid
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseGradient(true)}
                      className={cn(
                        'cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors',
                        useGradient ? 'bg-ink text-alabaster' : 'text-charcoal hover:text-ink'
                      )}
                    >
                      2-Color Gradient
                    </button>
                  </div>
                </div>

                {useGradient && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                    <span className="font-mono text-[10px] font-bold text-muted uppercase">
                      Gradient Direction
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'diagonal', label: '↘ 45°' },
                          { id: 'horizontal', label: '→ 0°' },
                          { id: 'vertical', label: '↓ 90°' },
                          { id: 'reverse-diagonal', label: '↙ 135°' },
                          { id: 'radial', label: '◎ Radial' },
                        ] as const
                      ).map((dir) => (
                        <button
                          key={dir.id}
                          type="button"
                          onClick={() => setGradientDirection(dir.id)}
                          className={cn(
                            'cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors',
                            gradientDirection === dir.id
                              ? 'border-brand bg-lilac text-brand-deep'
                              : 'border-hairline bg-pure text-charcoal hover:border-brand/40'
                          )}
                        >
                          {dir.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className={cn('grid gap-2.5 pt-1', useGradient ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
                  <label className="flex cursor-pointer items-center justify-between rounded-[12px] border border-hairline bg-pure px-3 py-2">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-muted uppercase">
                        {useGradient ? 'Color 1' : 'Foreground'}
                      </div>
                      <div className="font-mono text-xs font-bold text-ink">
                        {fgColor.toUpperCase()}
                      </div>
                    </div>
                    <span
                      className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-hairline shadow-xs"
                      style={{ backgroundColor: fgColor }}
                    >
                      <input
                        type="color"
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </span>
                  </label>

                  {useGradient && (
                    <label className="flex cursor-pointer items-center justify-between rounded-[12px] border border-hairline bg-pure px-3 py-2">
                      <div>
                        <div className="font-mono text-[10px] font-bold text-muted uppercase">
                          Color 2
                        </div>
                        <div className="font-mono text-xs font-bold text-ink">
                          {fgColorEnd.toUpperCase()}
                        </div>
                      </div>
                      <span
                        className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-hairline shadow-xs"
                        style={{ backgroundColor: fgColorEnd }}
                      >
                        <input
                          type="color"
                          value={fgColorEnd}
                          onChange={(e) => setFgColorEnd(e.target.value)}
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        />
                      </span>
                    </label>
                  )}

                  <label className="flex cursor-pointer items-center justify-between rounded-[12px] border border-hairline bg-pure px-3 py-2">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-muted uppercase">
                        Background
                      </div>
                      <div className="font-mono text-xs font-bold text-ink">
                        {bgColor.toUpperCase()}
                      </div>
                    </div>
                    <span
                      className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-hairline shadow-xs"
                      style={{ backgroundColor: bgColor }}
                    >
                      <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </span>
                  </label>
                </div>

                {useGradient && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setFgColor(fgColorEnd);
                        setFgColorEnd(fgColor);
                      }}
                      className="cursor-pointer font-mono text-[10px] font-bold text-brand-deep uppercase hover:underline"
                    >
                      ⇄ Swap Gradient Colors
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-ink">Quiet Margin</span>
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

                <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-ink">made with sowebuild.in</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showAttribution}
                    onClick={() => setShowAttribution((v) => !v)}
                    className={cn(
                      'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
                      showAttribution ? 'bg-brand-deep' : 'bg-hairline'
                    )}
                  >
                    <span
                      className={cn(
                        'block h-5 w-5 rounded-full bg-pure transition-transform',
                        showAttribution ? 'translate-x-5.5' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>
              </div>

              {lowContrast && (
                <div className="flex items-center gap-2 rounded-[12px] border border-[#FDE68A] bg-[var(--swb-warning-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--swb-warning)]">
                  <AlertTriangleIcon size={16} />
                  <span>
                    Low scan contrast ({contrastRatio}:1). Pick higher contrast for fast camera
                    scans.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Live Card Preview */}
        <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-20">
          <div className="rounded-[22px] border border-hairline bg-pure p-5 text-center shadow-[var(--shadow-card)] sm:p-6">
            <div className="flex items-center justify-between border-b border-hairline pb-3 font-mono text-[11px] font-bold text-ink">
              <span>LIVE CARD PREVIEW</span>
              <span className="text-brand-deep">ECC {effectiveEcc}</span>
            </div>

            <div className="my-5 flex items-center justify-center rounded-[18px] border border-hairline bg-paper/75 p-4">
              {renderError ? (
                <p className="text-xs font-medium text-[var(--swb-danger)]">{renderError}</p>
              ) : (
                <canvas
                  ref={canvasRef}
                  className="h-auto max-h-[430px] w-full max-w-[350px] rounded-[18px]"
                />
              )}
            </div>

            <div className="mb-4 flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3.5 py-2">
              <span className="font-mono text-[11px] font-bold text-charcoal uppercase">
                PNG Quality
              </span>
              <div className="flex gap-1.5">
                {([1, 2, 3] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setExportScale(sc)}
                    className={cn(
                      'cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold',
                      exportScale === sc
                        ? 'border-ink bg-ink text-alabaster'
                        : 'border-hairline bg-pure text-charcoal'
                    )}
                  >
                    {sc}x
                  </button>
                ))}
              </div>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
