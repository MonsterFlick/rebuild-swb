export type QrTemplateId =
  | 'apple-minimal'
  | 'google-review'
  | 'location'
  | 'wifi-guest'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'contact-card'
  | 'dark-studio'
  | 'plain';

export type QrModuleShape = 'square' | 'rounded' | 'dots' | 'diamond' | 'classy' | 'bars';
export type QrEyeShape = 'square' | 'rounded' | 'circle' | 'leaf' | 'dot-square';
export type QrBadgeType = 'none' | 'icon' | 'emoji' | 'image';

export type QrBadgeIconId =
  | 'star'
  | 'map-pin'
  | 'wifi'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'store'
  | 'coffee'
  | 'message'
  | 'globe'
  | 'sowebuild';

export interface QrBadgeIconDef {
  id: QrBadgeIconId;
  label: string;
  /** 24x24 viewBox SVG path strings */
  paths: string[];
  fillRule?: 'evenodd' | 'nonzero';
}

export const QR_BADGE_ICONS: readonly QrBadgeIconDef[] = [
  {
    id: 'star',
    label: 'Star',
    paths: [
      'M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.1 6.46L12 17.3l-5.8 3.06 1.1-6.46-4.7-4.58 6.5-.94L12 2.5z',
    ],
  },
  {
    id: 'map-pin',
    label: 'Pin',
    paths: [
      'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
    ],
    fillRule: 'evenodd',
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    paths: [
      'M12 18.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5z',
      'M8.1 15.6a5.5 5.5 0 0 1 7.8 0l-1.5 1.5a3.4 3.4 0 0 0-4.8 0l-1.5-1.5z',
      'M4.9 12.4a10 10 0 0 1 14.2 0l-1.5 1.5a7.9 7.9 0 0 0-11.2 0l-1.5-1.5z',
      'M1.7 9.2a14.5 14.5 0 0 1 20.6 0l-1.5 1.5a12.4 12.4 0 0 0-17.6 0L1.7 9.2z',
    ],
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    paths: [
      'M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.98.58 3.91 1.68 5.56L2.5 22l4.54-1.19a9.97 9.97 0 0 0 5 1.34h.01c5.53 0 10.02-4.49 10.02-10.02A9.97 9.97 0 0 0 12.04 2Zm5.83 14.23c-.25.7-1.45 1.33-2 1.42-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.9-4.27-5.05-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.18 1.4Z',
    ],
  },
  {
    id: 'instagram',
    label: 'Instagram',
    paths: [
      'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm4.5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm4.75-3.25a1 1 0 1 1 0 2 1 1 0 0 1 0-2z',
    ],
    fillRule: 'evenodd',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    paths: [
      'M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.49-1.46H16.5V4.45c-.27-.04-1.2-.12-2.28-.12-2.26 0-3.8 1.38-3.8 3.91v2.26H8v3h2.42V21h3.08z',
    ],
  },
  {
    id: 'youtube',
    label: 'YouTube',
    paths: [
      'M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81zM10 15.05V8.95L15.27 12 10 15.05z',
    ],
    fillRule: 'evenodd',
  },
  {
    id: 'store',
    label: 'Store',
    paths: [
      'M4 4h16l1.5 5.5A3 3 0 0 1 18.6 13c-.9 0-1.7-.4-2.3-1.1a3 3 0 0 1-4.6 0 3 3 0 0 1-4.6 0A3 3 0 0 1 5.4 13a3 3 0 0 1-2.9-3.5L4 4z',
      'M5 14v6h14v-6h-2v4H7v-4H5z',
    ],
  },
  {
    id: 'coffee',
    label: 'Cafe',
    paths: [
      'M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8zm12 2h2a2.5 2.5 0 0 1 0 5h-2v-5z',
      'M3 20.5h14v1.5H3v-1.5z',
    ],
  },
  {
    id: 'message',
    label: 'Chat',
    paths: [
      'M12 3C6.48 3 2 6.92 2 11.75c0 2.68 1.38 5.08 3.55 6.69L4.2 21.5l3.78-1.42c1.25.43 2.61.67 4.02.67 5.52 0 10-3.92 10-8.75S17.52 3 12 3z',
    ],
  },
  {
    id: 'globe',
    label: 'Web',
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.4 6h-3.1a14.4 14.4 0 0 0-1.6-3.7A8.03 8.03 0 0 1 19.4 8zM12 4.1c.9 1.2 1.6 2.5 2 3.9h-4c.4-1.4 1.1-2.7 2-3.9zM4.2 14a8.2 8.2 0 0 1 0-4h3.5a15.8 15.8 0 0 0 0 4H4.2zm.4 2h3.1c.4 1.3 1 2.6 1.6 3.7A8.03 8.03 0 0 1 4.6 16zm3.1-8H4.6a8.03 8.03 0 0 1 4.7-3.7c-.6 1.1-1.2 2.4-1.6 3.7zm4.3 11.9c-.9-1.2-1.6-2.5-2-3.9h4c-.4 1.4-1.1 2.7-2 3.9zm2.4-5.9H9.6a13.7 13.7 0 0 1 0-4h4.8a13.7 13.7 0 0 1 0 4zm.3 5.7c.6-1.1 1.2-2.4 1.6-3.7h3.1a8.03 8.03 0 0 1-4.7 3.7zm1.6-5.7a15.8 15.8 0 0 0 0-4h3.5a8.2 8.2 0 0 1 0 4h-3.5z',
    ],
  },
  {
    id: 'sowebuild',
    label: 'SWB',
    paths: [
      'M12 2.5L20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5L12 2.5zm0 3.2L6.5 8.8v6.4L12 18.3l5.5-3.1V8.8L12 5.7z',
    ],
    fillRule: 'evenodd',
  },
];

export const QR_EMOJI_PRESETS = ['⭐', '📍', '☕', '📶', '🚀', '💜', '🛍️', '🔗'] as const;

export interface QrPalettePreset {
  name: string;
  fg: string;
  fgEnd?: string;
  bg: string;
}

export const QR_PALETTES: readonly QrPalettePreset[] = [
  { name: 'Classic Ink', fg: '#140E24', bg: '#FFFFFF' },
  { name: 'Royal Violet', fg: '#7C3AED', fgEnd: '#4C1D95', bg: '#FFFFFF' },
  { name: 'Electric Pink', fg: '#9333EA', fgEnd: '#EC4899', bg: '#FFFFFF' },
  { name: 'Google Blue', fg: '#1A73E8', fgEnd: '#174EA6', bg: '#FFFFFF' },
  { name: 'Ocean Teal', fg: '#0284C7', fgEnd: '#0D9488', bg: '#FFFFFF' },
  { name: 'Emerald Mint', fg: '#059669', fgEnd: '#065F46', bg: '#FFFFFF' },
  { name: 'Sunset Amber', fg: '#EA580C', fgEnd: '#D97706', bg: '#FFFFFF' },
  { name: 'Crimson Rose', fg: '#E11D48', fgEnd: '#9F1239', bg: '#FFFFFF' },
  { name: 'Midnight Slate', fg: '#0F172A', fgEnd: '#334155', bg: '#FFFFFF' },
  { name: 'Deep Aubergine', fg: '#FAF8F5', fgEnd: '#CEB5FD', bg: '#140E24' },
  { name: 'Cyber Sky', fg: '#38BDF8', fgEnd: '#A78BFA', bg: '#0F172A' },
  { name: 'Warm Gold', fg: '#FDE68A', fgEnd: '#F59E0B', bg: '#140E24' },
];

export interface QrTemplateDef {
  id: QrTemplateId;
  name: string;
  badgeText: string;
  defaultTitle: string;
  defaultSubtitle: string;
  cardBg: string;
  cardBorder: string;
  titleColor: string;
  subtitleColor: string;
  qrBg: string;
  qrFg: string;
  qrFgEnd?: string;
  accentColor: string;
  suggestedMode: 'url' | 'review' | 'location' | 'wifi' | 'vcard' | 'message';
  suggestedIcon: QrBadgeIconId;
  suggestedModule: QrModuleShape;
  suggestedEye: QrEyeShape;
  swatchBg: string;
  swatchAccent: string;
}

export const QR_TEMPLATES: readonly QrTemplateDef[] = [
  {
    id: 'apple-minimal',
    name: 'Apple Minimal',
    badgeText: 'CLEAN',
    defaultTitle: 'Scan to Open',
    defaultSubtitle: 'Point your camera to launch instantly',
    cardBg: '#FFFFFF',
    cardBorder: '#E5E7EB',
    titleColor: '#140E24',
    subtitleColor: '#6B7280',
    qrBg: '#FFFFFF',
    qrFg: '#140E24',
    accentColor: '#140E24',
    suggestedMode: 'url',
    suggestedIcon: 'globe',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#FFFFFF',
    swatchAccent: '#140E24',
  },
  {
    id: 'google-review',
    name: 'Google Review',
    badgeText: 'REVIEWS',
    defaultTitle: 'Review us on Google',
    defaultSubtitle: 'Tap or scan to leave a 5-star review',
    cardBg: '#FFFFFF',
    cardBorder: '#E5E7EB',
    titleColor: '#1F2937',
    subtitleColor: '#4B5563',
    qrBg: '#FFFFFF',
    qrFg: '#1A73E8',
    qrFgEnd: '#174EA6',
    accentColor: '#FBBC04',
    suggestedMode: 'review',
    suggestedIcon: 'star',
    suggestedModule: 'dots',
    suggestedEye: 'rounded',
    swatchBg: '#FFFFFF',
    swatchAccent: '#1A73E8',
  },
  {
    id: 'location',
    name: 'Location & Maps',
    badgeText: 'MAPS',
    defaultTitle: 'Find Us Here',
    defaultSubtitle: 'Scan for directions in Google Maps',
    cardBg: '#FFFFFF',
    cardBorder: '#D1FAE5',
    titleColor: '#111827',
    subtitleColor: '#4B5563',
    qrBg: '#FFFFFF',
    qrFg: '#059669',
    qrFgEnd: '#065F46',
    accentColor: '#10B981',
    suggestedMode: 'location',
    suggestedIcon: 'map-pin',
    suggestedModule: 'rounded',
    suggestedEye: 'circle',
    swatchBg: '#ECFDF5',
    swatchAccent: '#059669',
  },
  {
    id: 'wifi-guest',
    name: 'Guest Wi-Fi',
    badgeText: 'WI-FI',
    defaultTitle: 'Connect to Wi-Fi',
    defaultSubtitle: 'Scan with camera to join network',
    cardBg: '#FAF8F5',
    cardBorder: '#E6DDF5',
    titleColor: '#140E24',
    subtitleColor: '#554B66',
    qrBg: '#FFFFFF',
    qrFg: '#6D28D9',
    qrFgEnd: '#4C1D95',
    accentColor: '#7C3AED',
    suggestedMode: 'wifi',
    suggestedIcon: 'wifi',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#F3EEFF',
    swatchAccent: '#7C3AED',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    badgeText: 'CHAT',
    defaultTitle: 'Chat on WhatsApp',
    defaultSubtitle: 'Scan to start a WhatsApp conversation',
    cardBg: '#FFFFFF',
    cardBorder: '#A7F3D0',
    titleColor: '#140E24',
    subtitleColor: '#047857',
    qrBg: '#FFFFFF',
    qrFg: '#059669',
    qrFgEnd: '#047857',
    accentColor: '#10B981',
    suggestedMode: 'url',
    suggestedIcon: 'whatsapp',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#ECFDF5',
    swatchAccent: '#059669',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    badgeText: 'SOCIAL',
    defaultTitle: 'Follow on Instagram',
    defaultSubtitle: 'Scan to open our Instagram profile',
    cardBg: '#FFFFFF',
    cardBorder: '#FBCFE8',
    titleColor: '#140E24',
    subtitleColor: '#6B21A8',
    qrBg: '#FFFFFF',
    qrFg: '#E1306C',
    qrFgEnd: '#833AB4',
    accentColor: '#E1306C',
    suggestedMode: 'url',
    suggestedIcon: 'instagram',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#FDF2F8',
    swatchAccent: '#E1306C',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    badgeText: 'SOCIAL',
    defaultTitle: 'Follow on Facebook',
    defaultSubtitle: 'Scan to visit our Facebook page',
    cardBg: '#FFFFFF',
    cardBorder: '#DBEAFE',
    titleColor: '#111827',
    subtitleColor: '#1E40AF',
    qrBg: '#FFFFFF',
    qrFg: '#1877F2',
    qrFgEnd: '#0C5DC7',
    accentColor: '#1877F2',
    suggestedMode: 'url',
    suggestedIcon: 'facebook',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#EFF6FF',
    swatchAccent: '#1877F2',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    badgeText: 'CHANNEL',
    defaultTitle: 'Subscribe on YouTube',
    defaultSubtitle: 'Scan to watch & subscribe',
    cardBg: '#FFFFFF',
    cardBorder: '#FECACA',
    titleColor: '#111827',
    subtitleColor: '#991B1B',
    qrBg: '#FFFFFF',
    qrFg: '#FF0000',
    qrFgEnd: '#B91C1C',
    accentColor: '#FF0000',
    suggestedMode: 'url',
    suggestedIcon: 'youtube',
    suggestedModule: 'rounded',
    suggestedEye: 'rounded',
    swatchBg: '#FEF2F2',
    swatchAccent: '#FF0000',
  },
  {
    id: 'contact-card',
    name: 'Business Card',
    badgeText: 'CONTACT',
    defaultTitle: 'Save Contact',
    defaultSubtitle: 'Scan to add phone, email & website',
    cardBg: '#F4F1EA',
    cardBorder: '#E6DDF5',
    titleColor: '#140E24',
    subtitleColor: '#554B66',
    qrBg: '#FFFFFF',
    qrFg: '#140E24',
    accentColor: '#7C3AED',
    suggestedMode: 'vcard',
    suggestedIcon: 'sowebuild',
    suggestedModule: 'square',
    suggestedEye: 'rounded',
    swatchBg: '#F4F1EA',
    swatchAccent: '#140E24',
  },
  {
    id: 'dark-studio',
    name: 'Dark Studio',
    badgeText: 'PREMIUM',
    defaultTitle: 'SoWeBuild Studio',
    defaultSubtitle: 'Scan to explore digital products',
    cardBg: '#140E24',
    cardBorder: '#2F244D',
    titleColor: '#FAF8F5',
    subtitleColor: '#C4BAD6',
    qrBg: '#1F1736',
    qrFg: '#FAF8F5',
    qrFgEnd: '#A78BFA',
    accentColor: '#A78BFA',
    suggestedMode: 'url',
    suggestedIcon: 'sowebuild',
    suggestedModule: 'dots',
    suggestedEye: 'circle',
    swatchBg: '#140E24',
    swatchAccent: '#A78BFA',
  },
  {
    id: 'plain',
    name: 'QR Only',
    badgeText: 'RAW',
    defaultTitle: '',
    defaultSubtitle: '',
    cardBg: '#FFFFFF',
    cardBorder: '#E6DDF5',
    titleColor: '#140E24',
    subtitleColor: '#554B66',
    qrBg: '#FFFFFF',
    qrFg: '#140E24',
    accentColor: '#7C3AED',
    suggestedMode: 'url',
    suggestedIcon: 'none' as unknown as QrBadgeIconId,
    suggestedModule: 'square',
    suggestedEye: 'square',
    swatchBg: '#FAF8F5',
    swatchAccent: '#554B66',
  },
];

export function getQrTemplateById(id: QrTemplateId): QrTemplateDef {
  return QR_TEMPLATES.find((t) => t.id === id) ?? QR_TEMPLATES[0];
}
