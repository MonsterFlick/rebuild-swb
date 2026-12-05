export interface WifiQrInput {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden?: boolean;
}

export interface VCardQrInput {
  fullName: string;
  phone: string;
  email: string;
  website: string;
  organization?: string;
}

export interface ContactMsgQrInput {
  kind: 'email' | 'sms';
  recipient: string;
  subject?: string;
  body?: string;
}

export function formatGoogleReviewPayload(urlOrPlaceId: string): string {
  const trimmed = urlOrPlaceId.trim();
  if (!trimmed) return 'https://sowebuild.in';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(trimmed)}`;
}

export function formatLocationPayload(queryOrUrl: string): string {
  const trimmed = queryOrUrl.trim();
  if (!trimmed) return 'https://maps.google.com/?q=Mumbai,India';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://maps.google.com/?q=${encodeURIComponent(trimmed)}`;
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function formatWifiPayload(input: WifiQrInput): string {
  const ssid = escapeWifiField(input.ssid.trim());
  const password = input.encryption === 'nopass' ? '' : escapeWifiField(input.password);
  const hidden = input.hidden ? 'H:true;' : '';
  return `WIFI:T:${input.encryption};S:${ssid};P:${password};${hidden};`;
}

export function formatVCardPayload(input: VCardQrInput): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${input.fullName.trim()}`,
    input.organization?.trim() ? `ORG:${input.organization.trim()}` : null,
    input.phone.trim() ? `TEL;TYPE=CELL:${input.phone.trim()}` : null,
    input.email.trim() ? `EMAIL:${input.email.trim()}` : null,
    input.website.trim() ? `URL:${input.website.trim()}` : null,
    'END:VCARD',
  ].filter(Boolean);
  return lines.join('\n');
}

export function formatEmailSmsPayload(input: ContactMsgQrInput): string {
  const to = input.recipient.trim();
  if (input.kind === 'sms') {
    const body = input.body?.trim();
    return body ? `SMSTO:${to}:${body}` : `SMSTO:${to}`;
  }
  const params = new URLSearchParams();
  if (input.subject?.trim()) params.set('subject', input.subject.trim());
  if (input.body?.trim()) params.set('body', input.body.trim());
  const qs = params.toString();
  return qs ? `mailto:${to}?${qs}` : `mailto:${to}`;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const normalized = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Returns WCAG 2.1 contrast ratio between two hex colors (1.0 to 21.0).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return 1;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
