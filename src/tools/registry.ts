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
    shortDescription:
      'Create custom QR codes with templates, logos, icons, emojis, frames, and downloadable PNG/SVG cards.',
    category: 'Generators',
    keywords: [
      'QR code generator',
      'QR code maker',
      'custom QR code',
      'QR code with logo',
      'branded QR code',
      'QR code templates',
      'google review qr',
      'location qr code',
    ],
    badge: 'Popular',
    iconKey: 'qr-code',
    steps: [
      {
        title: 'Pick a Card Template',
        detail: 'Start with Google Review, Location, Guest Wi-Fi, Business Card, or Apple Minimal.',
      },
      {
        title: 'Add Icon, Emoji or Logo',
        detail: 'Customize dot patterns, corner eyes, gradients, and center badges with auto ECC H.',
      },
      {
        title: 'Export Print-Ready Cards',
        detail: 'Copy to clipboard or download high-resolution PNG and crisp vector SVG cards.',
      },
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
  {
    slug: 'social-preview',
    name: 'Social Media Preview & Safe Area Studio',
    shortDescription:
      'Preview Instagram, Facebook, YouTube, LinkedIn, X, TikTok & Pinterest posts with safe-area overlays and transparent PNG guides.',
    category: 'Media',
    keywords: [
      'Instagram grid planner',
      'Instagram post preview',
      'Reels safe zone',
      'YouTube banner preview',
      'YouTube thumbnail preview',
      'YouTube Shorts safe area',
      'Facebook cover photo preview',
      'LinkedIn banner size',
      'Twitter header size',
      'TikTok safe zone',
      'Pinterest pin preview',
      'safe area PNG template',
    ],
    badge: 'New',
    iconKey: 'smartphone',
    steps: [
      {
        title: 'Pick Platform & Placement',
        detail: 'Select Instagram, Facebook, YouTube, LinkedIn, X, TikTok, or Pinterest and your exact placement.',
      },
      {
        title: 'Upload & Check Safe Zones',
        detail: 'Drop images or videos, adjust crop/zoom/pan, toggle platform UI chrome, and inspect desktop/mobile crops.',
      },
      {
        title: 'Export Creative or Transparent Guide',
        detail: 'Download your cropped creative PNG or export a 100% transparent Safe-Area PNG template for Figma, Canva, or CapCut.',
      },
    ],
    faq: [
      {
        q: 'What is the Transparent Safe-Area Guide PNG for?',
        a: 'It exports a 100% transparent PNG at exact platform pixel dimensions with dashed safe-zone boundaries and UI margin labels so you can layer it directly over your design in Figma, Canva, Photoshop, or CapCut.',
      },
      {
        q: 'Are my uploaded photos or videos sent to a server?',
        a: 'No. All image cropping, video previews, safe-area overlays, and PNG exports run 100% locally inside your browser.',
      },
      {
        q: 'Can I preview Instagram Carousels and the 3-column Grid Planner?',
        a: 'Yes. Both the Instagram Grid Planner and Carousel Previewer support multi-file uploads directly in the browser.',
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
