export type ToolCategory = 'Generators' | 'Converters' | 'Developer' | 'Text' | 'Media';

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  category: ToolCategory;
  keywords: string[];
  badge?: 'Popular' | 'New';
  iconKey: string;
  steps: { title: string; detail: string }[];
  faq: { q: string; a: string }[];
}

export const TOOLS_REGISTRY: ToolDefinition[] = [
  {
    slug: 'qr-maker',
    name: 'QR Code Maker',
    shortDescription: 'Generate custom PNG & SVG QR codes for URLs, Wi-Fi, and vCards.',
    category: 'Generators',
    keywords: ['qr code', 'wifi qr', 'vcard qr', 'svg qr generator', 'png qr', 'logo qr'],
    badge: 'Popular',
    iconKey: 'qr-code',
    steps: [
      { title: 'Choose Mode', detail: 'Pick URL/Text, Wi-Fi network, vCard contact, or Email/SMS.' },
      { title: 'Style & Verify', detail: 'Tune brand colors, size, quiet zone, ECC, or optional logo.' },
      { title: 'Export Instantly', detail: 'Copy PNG to clipboard or download crisp PNG and vector SVG.' },
    ],
    faq: [
      {
        q: 'Does my Wi-Fi password or link get uploaded to a server?',
        a: 'No. Every QR code is encoded and drawn 100% locally inside your browser using client-side Canvas and SVG rendering.',
      },
      {
        q: 'When should I use SVG instead of PNG?',
        a: 'Choose SVG for print menus, packaging, signage, or Figma decks where infinite sharp scaling is required. Use PNG for messaging apps and quick digital sharing.',
      },
      {
        q: 'Why does adding a center logo switch Error Correction to H?',
        a: 'Level H stores 30% redundancy so phone cameras still scan the QR code reliably even when your brand mark covers the center modules.',
      },
    ],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter & Validator',
    shortDescription: 'Format, validate, sort keys, and minify JSON locally in your browser.',
    category: 'Developer',
    keywords: ['json', 'formatter', 'validator', 'minify', 'pretty print', 'developer'],
    badge: 'New',
    iconKey: 'code',
    steps: [
      { title: 'Paste JSON', detail: 'Drop raw API payloads or config blobs into the editor pane.' },
      { title: 'Format or Minify', detail: 'Pretty-print with 2 or 4 spaces, sort keys, or compact.' },
      { title: 'Copy Clean Output', detail: 'One-click copy with instant syntax diagnostics if malformed.' },
    ],
    faq: [
      {
        q: 'Is it safe to paste sensitive API responses here?',
        a: 'Yes. Parsing and formatting run entirely in your browser tab with zero network requests.',
      },
      {
        q: 'Does key sorting modify nested arrays?',
        a: 'No. Recursive key sorting orders object keys alphabetically while preserving exact array element order.',
      },
    ],
  },
];

export const TOOL_CATEGORIES: readonly ('All' | ToolCategory)[] = [
  'All',
  'Generators',
  'Developer',
  'Converters',
  'Text',
  'Media',
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((tool) => tool.slug === slug);
}
