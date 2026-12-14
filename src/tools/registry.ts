export type ToolCategory = 'Generators' | 'Converters' | 'Developer' | 'Text' | 'Media';

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  category: ToolCategory;
  keywords: string[];
  badge?: 'Popular' | 'New';
  hidden?: boolean;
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
    slug: 'whatsapp-link-generator',
    name: 'WhatsApp Link & Message Generator',
    shortDescription:
      'Create wa.me links with formatted pre-filled messages, live chat preview, website button code, and an instant QR code.',
    category: 'Generators',
    keywords: [
      'whatsapp link generator',
      'wa.me link generator',
      'whatsapp pre-filled message',
      'whatsapp qr code',
      'whatsapp button html',
      'whatsapp message formatter',
    ],
    badge: 'New',
    iconKey: 'message',
    steps: [
      {
        title: 'Enter Number & Format Message',
        detail: 'Pick your country code, type your WhatsApp number, and style text with bold, italic, strikethrough, monospace, or lists.',
      },
      {
        title: 'Preview Chat & Copy Link',
        detail: 'Check the live WhatsApp chat preview and copy your short wa.me link or website button snippet.',
      },
      {
        title: 'Download Instant QR Code',
        detail: 'Export a crisp PNG or SVG QR code for packaging, store counters, flyers, or social bios.',
      },
    ],
    faq: [
      {
        q: 'Does my phone number or message get sent to a server?',
        a: 'No. Your wa.me link, formatted preview, HTML/React button code, and QR code are generated 100% locally in your browser.',
      },
      {
        q: 'Which WhatsApp text formatting styles work inside wa.me links?',
        a: 'Bold (*text*), italic (_text_), strikethrough (~text~), monospace (`text`), bullet lists (- item), and block quotes (> text) all render natively in WhatsApp.',
      },
    ],
  },
  {
    slug: 'social-preview',
    name: 'Social Media Preview & Safe Area Studio',
    shortDescription:
      'Preview Instagram, Facebook, YouTube, LinkedIn, X, TikTok & Pinterest posts with safe-area overlays and transparent PNG guides.',
    category: 'Media',
    hidden: true,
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

export function getVisibleTools(): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((tool) => !tool.hidden);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((tool) => tool.slug === slug);
}
