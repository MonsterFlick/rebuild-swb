export interface WhatsAppLinkInput {
  countryCode: string;
  phone: string;
  message: string;
}

export const POPULAR_COUNTRY_CODES = [
  { code: '91', label: 'India (+91)' },
  { code: '1', label: 'US / Canada (+1)' },
  { code: '44', label: 'UK (+44)' },
  { code: '971', label: 'UAE (+971)' },
  { code: '65', label: 'Singapore (+65)' },
  { code: '61', label: 'Australia (+61)' },
  { code: '49', label: 'Germany (+49)' },
] as const;

export const WHATSAPP_MESSAGE_PRESETS = [
  {
    id: 'inquiry',
    label: 'Project / Service Inquiry',
    message:
      'Hi! I found you via your website and would like to discuss:\n- *Service:* Website / App\n- *Timeline:* This month\n\nPlease share the next steps.',
  },
  {
    id: 'order',
    label: 'Product Order',
    message:
      'Hello! I would like to place an order:\n- *Item:* _Product Name_\n- *Quantity:* 1\n\nPlease confirm availability and total.',
  },
  {
    id: 'booking',
    label: 'Appointment Booking',
    message:
      'Hi, I would like to book an appointment.\n> Preferred date & time: _Tomorrow, 4:00 PM_\n\nPlease let me know if this slot is open.',
  },
  {
    id: 'support',
    label: 'Support Request',
    message:
      'Hello Support Team,\nI need help with `Order #1024`.\nIssue details: ',
  },
] as const;

/**
 * Normalizes a country code + phone input into digits-only E.164 format for wa.me URLs.
 */
export function normalizeWhatsAppPhone(countryCode: string, phone: string): string {
  const cleanCode = countryCode.replace(/\D/g, '');
  const trimmedPhone = phone.trim();

  // If user pasted a full international number starting with +, trust their full digits
  if (trimmedPhone.startsWith('+')) {
    return trimmedPhone.replace(/\D/g, '');
  }

  let digits = trimmedPhone.replace(/\D/g, '');
  // Strip leading trunk zero(s) commonly typed in local numbers
  digits = digits.replace(/^0+/, '');

  if (!digits) return cleanCode;
  if (cleanCode && digits.startsWith(cleanCode) && digits.length > cleanCode.length + 6) {
    return digits;
  }
  return `${cleanCode}${digits}`;
}

export function buildWhatsAppLink(input: WhatsAppLinkInput): string {
  const e164 = normalizeWhatsAppPhone(input.countryCode, input.phone);
  const base = e164 ? `https://wa.me/${e164}` : 'https://wa.me/';
  const msg = input.message.trim();
  if (!msg) return base;
  return `${base}?text=${encodeURIComponent(msg)}`;
}

export type WhatsAppFormatKind = 'bold' | 'italic' | 'strike' | 'mono' | 'quote' | 'bullet';

export function applyWhatsAppFormatting(
  text: string,
  selStart: number,
  selEnd: number,
  kind: WhatsAppFormatKind
): { nextText: string; nextCursorStart: number; nextCursorEnd: number } {
  const before = text.slice(0, selStart);
  const selected = text.slice(selStart, selEnd);
  const after = text.slice(selEnd);

  if (kind === 'quote' || kind === 'bullet') {
    const prefix = kind === 'quote' ? '> ' : '- ';
    const content = selected || (kind === 'quote' ? 'Quoted text' : 'List item');
    const lines = content.split('\n').map((line) => (line.startsWith(prefix) ? line : `${prefix}${line}`));
    const inserted = lines.join('\n');
    const needsNewline = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
    const nextText = `${before}${needsNewline}${inserted}${after}`;
    const start = before.length + needsNewline.length;
    return { nextText, nextCursorStart: start, nextCursorEnd: start + inserted.length };
  }

  const markers: Record<'bold' | 'italic' | 'strike' | 'mono', { open: string; close: string; placeholder: string }> = {
    bold: { open: '*', close: '*', placeholder: 'bold text' },
    italic: { open: '_', close: '_', placeholder: 'italic text' },
    strike: { open: '~', close: '~', placeholder: 'strikethrough' },
    mono: { open: '`', close: '`', placeholder: 'code' },
  };

  const { open, close, placeholder } = markers[kind];
  const inner = selected || placeholder;
  const wrapped = `${open}${inner}${close}`;
  const nextText = `${before}${wrapped}${after}`;
  const start = before.length + open.length;
  return {
    nextText,
    nextCursorStart: start,
    nextCursorEnd: start + inner.length,
  };
}

export function buildWebsiteButtonSnippet(options: {
  href: string;
  label: string;
  theme: 'emerald' | 'dark' | 'outline';
  framework: 'html' | 'react';
}): string {
  const label = options.label.trim() || 'Chat on WhatsApp';
  const styles =
    options.theme === 'emerald'
      ? 'background:#059669;color:#FFFFFF;border:1px solid #059669;'
      : options.theme === 'dark'
        ? 'background:#140E24;color:#FAF8F5;border:1px solid #140E24;'
        : 'background:#FFFFFF;color:#059669;border:1px solid #A7F3D0;';

  if (options.framework === 'react') {
    const reactStyle =
      options.theme === 'emerald'
        ? `{ backgroundColor: '#059669', color: '#FFFFFF', border: '1px solid #059669' }`
        : options.theme === 'dark'
          ? `{ backgroundColor: '#140E24', color: '#FAF8F5', border: '1px solid #140E24' }`
          : `{ backgroundColor: '#FFFFFF', color: '#059669', border: '1px solid #A7F3D0' }`;

    return `<a
  href="${options.href}"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 18px',
    borderRadius: '9999px',
    fontWeight: 600,
    fontSize: '14px',
    textDecoration: 'none',
    ...${reactStyle},
  }}
>
  ${label}
</a>`;
  }

  return `<a href="${options.href}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:9999px;font-family:system-ui,sans-serif;font-weight:600;font-size:14px;text-decoration:none;${styles}">${label}</a>`;
}
