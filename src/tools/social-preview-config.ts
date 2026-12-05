export type SocialPlatformId =
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'linkedin'
  | 'x'
  | 'tiktok'
  | 'pinterest';

export type PlacementKind =
  | 'standard'
  | 'vertical-video'
  | 'grid-planner'
  | 'carousel'
  | 'profile-avatar'
  | 'banner'
  | 'thumbnail'
  | 'multi-image';

export interface FormatPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  ratioLabel: string;
}

export interface SafeZoneBox {
  id: string;
  label: string;
  /** Normalized 0..1 coordinates relative to canvas */
  x: number;
  y: number;
  w: number;
  h: number;
  tone: 'safe' | 'caution' | 'danger';
  shape?: 'rect' | 'circle';
  marginNote?: string;
}

export interface PlacementSpec {
  id: string;
  platform: SocialPlatformId;
  name: string;
  shortName: string;
  kind: PlacementKind;
  description: string;
  formats: FormatPreset[];
  supportsDesktopMobile?: boolean;
  supportsVideo?: boolean;
  supportsMultiUpload?: boolean;
  safeZones: SafeZoneBox[];
  safeNotes: string[];
  seoTags: string[];
}

export interface PlatformSpec {
  id: SocialPlatformId;
  name: string;
  accentHex: string;
  tintHex: string;
  tagline: string;
}

export const PLATFORM_SPECS: readonly PlatformSpec[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    accentHex: '#E1306C',
    tintHex: '#FDF2F8',
    tagline: 'Grid Planner, Posts, Carousels, Reels, Stories & Highlights',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    accentHex: '#1877F2',
    tintHex: '#EFF6FF',
    tagline: 'Desktop/Mobile Covers, Profile DP, Feed Media, Stories & Reels',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    accentHex: '#FF0000',
    tintHex: '#FEF2F2',
    tagline: 'TV/Desktop/Mobile Channel Art, Avatar, Thumbnails & Shorts',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    accentHex: '#0A66C2',
    tintHex: '#EFF6FF',
    tagline: 'Personal & Company Banners, Logos, Feed Posts & Carousels',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    accentHex: '#140E24',
    tintHex: '#F3EEFF',
    tagline: 'Header Banners, Profile Avatars & Multi-Image Timeline Crops',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    accentHex: '#0F172A',
    tintHex: '#F0FDFA',
    tagline: 'Vertical Video Safe Zones & 3-Column Profile Grid',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    accentHex: '#E60023',
    tintHex: '#FEF2F2',
    tagline: 'Standard & Tall Pins in Masonry Feed & Profile Boards',
  },
];

export const PLACEMENT_SPECS: readonly PlacementSpec[] = [
  // ======================== INSTAGRAM ========================
  {
    id: 'ig-grid',
    platform: 'instagram',
    name: 'Grid Planner',
    shortName: 'Grid Planner',
    kind: 'grid-planner',
    description: 'Arrange multiple posts and preview how your Instagram profile grid looks.',
    formats: [
      { id: '3x4', label: '3:4 Grid (2025+)', width: 1080, height: 1440, ratioLabel: '3:4' },
      { id: '1x1', label: '1:1 Classic Grid', width: 1080, height: 1080, ratioLabel: '1:1' },
    ],
    supportsMultiUpload: true,
    safeZones: [
      {
        id: 'ig-grid-center',
        label: '1:1 Center Crop Safe',
        x: 0.05,
        y: 0.125,
        w: 0.9,
        h: 0.75,
        tone: 'safe',
        marginNote: 'Keep focal subject inside center 75% height for 1:1 & 3:4 grid crops.',
      },
    ],
    safeNotes: [
      'Newer Instagram profiles display 3:4 vertical tiles; keep key text inside the center 1:1 square so older views never clip.',
    ],
    seoTags: ['Instagram grid planner', 'Instagram feed planner', 'Instagram grid preview'],
  },
  {
    id: 'ig-post',
    platform: 'instagram',
    name: 'Post Previewer',
    shortName: 'Feed Post',
    kind: 'standard',
    description: 'Preview single posts in 3:4, 4:5, 1:1, and 1.91:1 with grid-crop safety.',
    formats: [
      { id: '4x5', label: '4:5 Portrait', width: 1080, height: 1350, ratioLabel: '4:5' },
      { id: '3x4', label: '3:4 Tall', width: 1080, height: 1440, ratioLabel: '3:4' },
      { id: '1x1', label: '1:1 Square', width: 1080, height: 1080, ratioLabel: '1:1' },
      { id: '191x1', label: '1.91:1 Landscape', width: 1080, height: 566, ratioLabel: '1.91:1' },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-post-safe',
        label: 'Core Safe Frame (8% Margin)',
        x: 0.08,
        y: 0.1,
        w: 0.84,
        h: 0.8,
        tone: 'safe',
        marginNote: '8% horizontal / 10% vertical breathing margin avoids profile grid edge clipping.',
      },
    ],
    safeNotes: [
      '4:5 (1080 × 1350) and 3:4 (1080 × 1440) capture maximum vertical feed real estate.',
    ],
    seoTags: [
      'Instagram post preview',
      'Instagram post size',
      'Instagram dimensions',
      'Instagram image size',
      'Instagram safe area',
    ],
  },
  {
    id: 'ig-carousel',
    platform: 'instagram',
    name: 'Carousel Previewer',
    shortName: 'Carousel',
    kind: 'carousel',
    description: 'Upload multiple slides, swipe through them, and check cover appearance.',
    formats: [
      { id: '4x5', label: '4:5 Carousel', width: 1080, height: 1350, ratioLabel: '4:5' },
      { id: '3x4', label: '3:4 Carousel', width: 1080, height: 1440, ratioLabel: '3:4' },
      { id: '1x1', label: '1:1 Carousel', width: 1080, height: 1080, ratioLabel: '1:1' },
    ],
    supportsMultiUpload: true,
    safeZones: [
      {
        id: 'ig-car-safe',
        label: 'Slide Text Safe Area',
        x: 0.08,
        y: 0.08,
        w: 0.84,
        h: 0.8,
        tone: 'safe',
        marginNote: 'Bottom 12% holds carousel pagination dots; top-right holds slide counter badge.',
      },
    ],
    safeNotes: [
      'Keep headlines clear of the top-right 1/N counter pill and bottom pagination dots.',
    ],
    seoTags: ['Instagram carousel preview', 'carousel post preview', 'Instagram carousel size'],
  },
  {
    id: 'ig-reel',
    platform: 'instagram',
    name: 'Reel Previewer',
    shortName: 'Reels 9:16',
    kind: 'vertical-video',
    description: 'Preview 9:16 Reels with Instagram interface overlays and safe-area guides.',
    formats: [{ id: '9x16', label: '9:16 Reel', width: 1080, height: 1920, ratioLabel: '9:16' }],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-reel-safe',
        label: 'Reels Safe Content Zone',
        x: 0.0602,
        y: 0.1406,
        w: 0.8796,
        h: 0.5104,
        tone: 'safe',
        marginNote: 'Top 270px header · Left/Right 65px · Bottom 670px caption/audio (768px for ads).',
      },
      {
        id: 'ig-reel-right-actions',
        label: 'Right Action Buttons Stack',
        x: 0.8148,
        y: 0.4375,
        w: 0.125,
        h: 0.2135,
        tone: 'caution',
        marginNote: 'Avoid lower-right Like, Comment, Share & Repost icons (~135px wide).',
      },
    ],
    safeNotes: [
      '2026 Reels spec (1080×1920): Keep key visuals inside 950×980px (270px top, 670px bottom, 65px sides) and watch the lower-right action icons.',
    ],
    seoTags: ['Instagram Reels preview', 'Reels dimensions', 'Reels size', 'Reels safe zone'],
  },
  {
    id: 'ig-story',
    platform: 'instagram',
    name: 'Story Previewer',
    shortName: 'Story 9:16',
    kind: 'vertical-video',
    description: 'Preview 9:16 Stories with progress bars, reply tray, and safe-area guides.',
    formats: [{ id: '9x16', label: '9:16 Story', width: 1080, height: 1920, ratioLabel: '9:16' }],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-story-safe',
        label: 'Stories Safe Zone',
        x: 0.0602,
        y: 0.1406,
        w: 0.8796,
        h: 0.7188,
        tone: 'safe',
        marginNote: 'Top 270px progress & profile · Bottom 270px message reply tray.',
      },
    ],
    safeNotes: [
      'Leave 270px clear at the top and bottom so stickers, CTAs, and text are never blocked.',
    ],
    seoTags: ['Instagram Story preview', 'Instagram Story size', 'Story dimensions', 'Story safe area'],
  },
  {
    id: 'ig-profile',
    platform: 'instagram',
    name: 'Profile & Highlight Previewer',
    shortName: 'Profile & DP',
    kind: 'profile-avatar',
    description: 'Preview circular profile picture, bio layout, and highlight covers.',
    formats: [
      { id: 'dp', label: 'Profile DP (1:1)', width: 320, height: 320, ratioLabel: '1:1' },
      { id: 'hl', label: 'Highlight Cover (9:16)', width: 1080, height: 1920, ratioLabel: '9:16' },
    ],
    safeZones: [
      {
        id: 'ig-dp-circle',
        label: 'Circular DP Safe Zone',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Corners are cropped into a circle in feed, stories, and profile.',
      },
    ],
    safeNotes: [
      'Highlight covers are uploaded at 1080 × 1920 but cropped to a centered 1:1 circle on your profile.',
    ],
    seoTags: [
      'Instagram profile preview',
      'Instagram profile picture size',
      'Instagram DP preview',
      'Instagram highlight cover size',
    ],
  },

  // ======================== FACEBOOK ========================
  {
    id: 'fb-cover',
    platform: 'facebook',
    name: 'Cover Photo Previewer',
    shortName: 'Cover Photo',
    kind: 'banner',
    description: 'Preview Page/Profile cover banners on Desktop (820×312) and Mobile (640×360).',
    formats: [
      { id: 'fb-cover-master', label: '851 × 315 Page Cover', width: 851, height: 315, ratioLabel: '2.7:1' },
      { id: 'fb-group-cover', label: '1640 × 856 Group Cover', width: 1640, height: 856, ratioLabel: '1.91:1' },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'fb-cover-safe',
        label: 'Desktop + Mobile Safe Center',
        x: 0.1716,
        y: 0.019,
        w: 0.658,
        h: 0.9619,
        tone: 'safe',
        marginNote: 'Keep text & logos inside the centered 560×303px zone so mobile\'s 16:9 crop doesn\'t clip edges.',
      },
    ],
    safeNotes: [
      '2026 FB Page Cover: Upload 851×315 (mobile 16:9 crop shows 560×303px center; desktop shows 820×312).',
    ],
    seoTags: [
      'Facebook cover photo preview',
      'Facebook banner size',
      'Facebook cover dimensions',
      'Facebook cover mobile preview',
    ],
  },
  {
    id: 'fb-avatar',
    platform: 'facebook',
    name: 'Profile Picture Previewer',
    shortName: 'Profile DP',
    kind: 'profile-avatar',
    description: 'Preview circular Facebook profile/page picture cropping.',
    formats: [{ id: 'fb-dp', label: '1:1 Avatar', width: 1080, height: 1080, ratioLabel: '1:1' }],
    safeZones: [
      {
        id: 'fb-dp-circle',
        label: 'Circular Crop Safe',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Displayed at 176×176 desktop, 196×196 mobile, and 40×40 in comments.',
      },
    ],
    safeNotes: ['Keep logos centered with 12% padding so circular masks never clip corners.'],
    seoTags: ['Facebook profile picture size', 'Facebook DP size', 'Facebook profile photo preview'],
  },
  {
    id: 'fb-post',
    platform: 'facebook',
    name: 'Post & Media Previewer',
    shortName: 'Feed & Link Post',
    kind: 'multi-image',
    description: 'Preview single feed images, multi-image grids, shared links, and video posts.',
    formats: [
      { id: 'fb-link', label: '1.91:1 Link / Feed', width: 1200, height: 630, ratioLabel: '1.91:1' },
      { id: 'fb-4x5', label: '4:5 Portrait', width: 1080, height: 1350, ratioLabel: '4:5' },
      { id: 'fb-1x1', label: '1:1 Square', width: 1080, height: 1080, ratioLabel: '1:1' },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'fb-post-safe',
        label: 'Feed Safe Margin (6%)',
        x: 0.06,
        y: 0.06,
        w: 0.88,
        h: 0.88,
        tone: 'safe',
        marginNote: '6% edge safety prevents subtle mobile card rounding clips.',
      },
    ],
    safeNotes: ['1200 × 630 is standard for shared links; 1080 × 1350 maximizes mobile feed height.'],
    seoTags: ['Facebook post size', 'Facebook image dimensions', 'Facebook post preview', 'Facebook video size'],
  },
  {
    id: 'fb-vertical',
    platform: 'facebook',
    name: 'Story & Reel Previewer',
    shortName: 'Story & Reels',
    kind: 'vertical-video',
    description: 'Preview vertical 9:16 Facebook Stories and Reels with UI safe zones.',
    formats: [{ id: '9x16', label: '9:16 Vertical', width: 1080, height: 1920, ratioLabel: '9:16' }],
    supportsVideo: true,
    safeZones: [
      {
        id: 'fb-vert-safe',
        label: 'FB Vertical Safe Zone',
        x: 0.0602,
        y: 0.1406,
        w: 0.7731,
        h: 0.6198,
        tone: 'safe',
        marginNote: 'Top 270px header · Right 180px actions · Left 65px · Bottom 460px caption/CTA.',
      },
    ],
    safeNotes: ['Keep headlines and faces above the bottom 24% caption & reaction area.'],
    seoTags: ['Facebook Story size', 'Facebook Reels size', 'Facebook vertical video preview'],
  },

  // ======================== YOUTUBE ========================
  {
    id: 'yt-banner',
    platform: 'youtube',
    name: 'Channel Art Previewer',
    shortName: 'Channel Banner',
    kind: 'banner',
    description: 'Preview 2560×1440 channel banners across TV, Desktop, Tablet, and Mobile.',
    formats: [{ id: 'yt-tv', label: '2560 × 1440 TV Master', width: 2560, height: 1440, ratioLabel: '16:9' }],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'yt-desktop-band',
        label: 'Desktop Band (2560 × 423)',
        x: 0,
        y: 0.3531,
        w: 1,
        h: 0.2938,
        tone: 'caution',
        marginNote: 'Visible on wide desktop monitors.',
      },
      {
        id: 'yt-safe-center',
        label: 'Always-Safe Text/Logo (1546 × 423)',
        x: 0.198,
        y: 0.3531,
        w: 0.6039,
        h: 0.2938,
        tone: 'safe',
        marginNote: 'Guaranteed visible on Mobile, Tablet, Desktop & TV.',
      },
    ],
    safeNotes: [
      'Upload at 2560 × 1440. Place logos and text strictly inside the centered 1546 × 423 safe box.',
    ],
    seoTags: [
      'YouTube banner preview',
      'YouTube channel art size',
      'YouTube banner safe area',
      'YouTube channel banner dimensions',
    ],
  },
  {
    id: 'yt-avatar',
    platform: 'youtube',
    name: 'Profile Picture Previewer',
    shortName: 'Channel Avatar',
    kind: 'profile-avatar',
    description: 'Preview 800×800 channel avatar circular crop across channel header & comments.',
    formats: [{ id: 'yt-dp', label: '800 × 800 Avatar', width: 800, height: 800, ratioLabel: '1:1' }],
    safeZones: [
      {
        id: 'yt-dp-circle',
        label: 'Circular Crop Safe',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Keep wordmarks centered; tiny comment avatars render at 40×40.',
      },
    ],
    safeNotes: ['High-contrast icons read best at 40×40 inside YouTube comment threads.'],
    seoTags: ['YouTube profile picture size', 'YouTube avatar preview'],
  },
  {
    id: 'yt-thumbnail',
    platform: 'youtube',
    name: 'Thumbnail Previewer',
    shortName: 'Thumbnail',
    kind: 'thumbnail',
    description: 'Preview 1280×720 thumbnails in Home Grid, Watch Next sidebar, and Mobile feed.',
    formats: [{ id: 'yt-thumb', label: '1280 × 720 (16:9)', width: 1280, height: 720, ratioLabel: '16:9' }],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'yt-thumb-safe',
        label: 'Thumbnail Safe Frame',
        x: 0.04,
        y: 0.06,
        w: 0.92,
        h: 0.88,
        tone: 'safe',
        marginNote: 'Avoid placing text in the bottom-right corner where the duration pill sits.',
      },
    ],
    safeNotes: ['Bottom-right corner (~160×64px) is covered by the video timestamp badge.'],
    seoTags: ['YouTube thumbnail preview', 'YouTube thumbnail size', 'YouTube thumbnail checker'],
  },
  {
    id: 'yt-shorts',
    platform: 'youtube',
    name: 'Shorts Previewer',
    shortName: 'Shorts 9:16',
    kind: 'vertical-video',
    description: 'Preview vertical YouTube Shorts with right action bar and bottom metadata overlay.',
    formats: [{ id: '9x16', label: '9:16 Shorts', width: 1080, height: 1920, ratioLabel: '9:16' }],
    supportsVideo: true,
    safeZones: [
      {
        id: 'yt-shorts-safe',
        label: 'Shorts Safe Content Zone',
        x: 0.0556,
        y: 0.1146,
        w: 0.8148,
        h: 0.6667,
        tone: 'safe',
        marginNote: 'Top 220px search/header · Right 140px actions · Left 60px · Bottom 420px title, channel & audio.',
      },
    ],
    safeNotes: ['2026 Shorts spec (1080×1920): Central 880×1280px window stays clear of top 220px header, bottom 420px UI & 140px right bar.'],
    seoTags: ['YouTube Shorts preview', 'YouTube Shorts dimensions', 'YouTube Shorts safe area'],
  },

  // ======================== LINKEDIN ========================
  {
    id: 'li-banner',
    platform: 'linkedin',
    name: 'Profile & Company Banner',
    shortName: 'Cover Banner',
    kind: 'banner',
    description: 'Preview Personal (1584×396) & Company (1128×191) banners across desktop and mobile.',
    formats: [
      { id: 'li-personal', label: 'Personal (1584×396)', width: 1584, height: 396, ratioLabel: '4:1' },
      { id: 'li-company', label: 'Company (1128×191)', width: 1128, height: 191, ratioLabel: '5.9:1' },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'li-banner-safe',
        label: 'Right-Aligned Text Safe Zone',
        x: 0.36,
        y: 0.14,
        w: 0.6,
        h: 0.72,
        tone: 'safe',
        marginNote: 'Bottom-left ~568×264px is overlapped by the profile avatar on mobile & desktop.',
      },
    ],
    safeNotes: ['Always place taglines and contact info on the right 65% of the LinkedIn banner.'],
    seoTags: ['LinkedIn banner size', 'LinkedIn background photo size', 'LinkedIn company cover preview'],
  },
  {
    id: 'li-avatar',
    platform: 'linkedin',
    name: 'Profile Picture Previewer',
    shortName: 'Profile / Logo',
    kind: 'profile-avatar',
    description: 'Preview personal circular DP (400×400) or company square-rounded logo (300×300).',
    formats: [
      { id: 'li-dp', label: 'Personal Circle (400×400)', width: 400, height: 400, ratioLabel: '1:1' },
      { id: 'li-logo', label: 'Company Logo (300×300)', width: 300, height: 300, ratioLabel: '1:1' },
    ],
    safeZones: [
      {
        id: 'li-dp-safe',
        label: 'Avatar Safe Margin',
        x: 0.1,
        y: 0.1,
        w: 0.8,
        h: 0.8,
        tone: 'safe',
        shape: 'circle',
        marginNote: '10% padding ensures crisp framing in feed & search.',
      },
    ],
    safeNotes: ['Personal avatars crop circular; company logos display as rounded squares.'],
    seoTags: ['LinkedIn profile picture size', 'LinkedIn logo size'],
  },
  {
    id: 'li-post',
    platform: 'linkedin',
    name: 'Post & Carousel Previewer',
    shortName: 'Post & Carousel',
    kind: 'carousel',
    description: 'Preview single-image, PDF/document carousel, and video posts in the LinkedIn feed.',
    formats: [
      { id: 'li-4x5', label: '4:5 Portrait / PDF', width: 1080, height: 1350, ratioLabel: '4:5' },
      { id: 'li-1x1', label: '1:1 Square', width: 1080, height: 1080, ratioLabel: '1:1' },
      { id: 'li-link', label: '1.91:1 Landscape', width: 1200, height: 627, ratioLabel: '1.91:1' },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'li-post-safe',
        label: 'Carousel / Feed Safe Zone',
        x: 0.07,
        y: 0.08,
        w: 0.86,
        h: 0.82,
        tone: 'safe',
        marginNote: 'Bottom bar shows PDF page counter on hover.',
      },
    ],
    safeNotes: ['4:5 (1080 × 1350) document carousels get the highest mobile feed dwell time.'],
    seoTags: [
      'LinkedIn post size',
      'LinkedIn image dimensions',
      'LinkedIn carousel preview',
      'LinkedIn video size',
    ],
  },

  // ======================== X (TWITTER) ========================
  {
    id: 'x-profile',
    platform: 'x',
    name: 'Profile & Header Previewer',
    shortName: 'Header & Avatar',
    kind: 'banner',
    description: 'Preview X 1500×500 header banners and circular avatar overlap on desktop & mobile.',
    formats: [{ id: 'x-header', label: '1500 × 500 Header', width: 1500, height: 500, ratioLabel: '3:1' }],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'x-header-safe',
        label: 'Header Safe Area',
        x: 0.08,
        y: 0.14,
        w: 0.84,
        h: 0.62,
        tone: 'safe',
        marginNote: 'Bottom-left 22% overlaps the circular profile avatar; top/bottom edges crop on mobile.',
      },
    ],
    safeNotes: ['Avoid putting text in the bottom-left 300×150px zone behind the avatar.'],
    seoTags: ['Twitter header size', 'X banner size', 'Twitter profile picture size', 'X profile preview'],
  },
  {
    id: 'x-post',
    platform: 'x',
    name: 'Post & Media Previewer',
    shortName: 'Timeline Media',
    kind: 'multi-image',
    description: 'Preview single image, multi-image 2/3/4-grid crops, and video posts in the timeline.',
    formats: [
      { id: 'x-16x9', label: '16:9 Wide', width: 1600, height: 900, ratioLabel: '16:9' },
      { id: 'x-1x1', label: '1:1 Square', width: 1080, height: 1080, ratioLabel: '1:1' },
      { id: 'x-4x5', label: '4:5 Portrait', width: 1080, height: 1350, ratioLabel: '4:5' },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'x-post-safe',
        label: 'Timeline Crop Safe Zone',
        x: 0.06,
        y: 0.08,
        w: 0.88,
        h: 0.84,
        tone: 'safe',
        marginNote: 'Multi-image grids crop tightly on mobile.',
      },
    ],
    safeNotes: ['16:9 (1600 × 900) displays uncropped in single-image timelines on both desktop and mobile.'],
    seoTags: ['Twitter image size', 'X post image size', 'Twitter post preview', 'X video dimensions'],
  },

  // ======================== TIKTOK ========================
  {
    id: 'tt-video',
    platform: 'tiktok',
    name: 'Video Previewer',
    shortName: 'Video 9:16',
    kind: 'vertical-video',
    description: 'Preview vertical TikTok videos with For You header, right actions, and safe zones.',
    formats: [{ id: '9x16', label: '9:16 TikTok', width: 1080, height: 1920, ratioLabel: '9:16' }],
    supportsVideo: true,
    safeZones: [
      {
        id: 'tt-safe',
        label: 'TikTok Safe Zone',
        x: 0.0556,
        y: 0.1042,
        w: 0.8333,
        h: 0.6667,
        tone: 'safe',
        marginNote: 'Top 200px tabs · Right 120px actions · Left 60px · Bottom 440px caption, sound & nav.',
      },
    ],
    safeNotes: [
      '2026 TikTok spec (1080×1920): Keep text inside 900×1280px center (200px top, 440px bottom, 120px right, 60px left).',
    ],
    seoTags: ['TikTok video size', 'TikTok dimensions', 'TikTok safe zone', 'TikTok video preview'],
  },
  {
    id: 'tt-profile',
    platform: 'tiktok',
    name: 'Profile Previewer',
    shortName: 'Profile Grid',
    kind: 'profile-avatar',
    description: 'Preview TikTok circular profile picture and 3-column video cover grid.',
    formats: [{ id: 'tt-dp', label: '400 × 400 Avatar (200px min)', width: 400, height: 400, ratioLabel: '1:1' }],
    safeZones: [
      {
        id: 'tt-dp-circle',
        label: 'Circular Avatar Safe',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Keep face/logo centered with 12% outer padding.',
      },
    ],
    safeNotes: ['Profile video covers display at 3:4; center titles vertically so they remain legible.'],
    seoTags: ['TikTok profile picture size', 'TikTok profile preview'],
  },

  // ======================== PINTEREST ========================
  {
    id: 'pin-standard',
    platform: 'pinterest',
    name: 'Pin Previewer',
    shortName: 'Pin Feed & Detail',
    kind: 'standard',
    description: 'Preview Standard (2:3), Tall (1:2.1), and Square Pins in masonry feed & detail views.',
    formats: [
      { id: 'pin-2x3', label: '2:3 Standard Pin', width: 1000, height: 1500, ratioLabel: '2:3' },
      { id: 'pin-tall', label: '1:2.1 Tall Pin', width: 1000, height: 2100, ratioLabel: '1:2.1' },
      { id: 'pin-1x1', label: '1:1 Square', width: 1000, height: 1000, ratioLabel: '1:1' },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'pin-safe',
        label: 'Pin Text Safe Margin',
        x: 0.08,
        y: 0.08,
        w: 0.84,
        h: 0.82,
        tone: 'safe',
        marginNote: 'Top-right shows Save button on hover; bottom corners hold source domain.',
      },
    ],
    safeNotes: ['2:3 (1000 × 1500) never truncates in masonry grids; avoid ratios taller than 1:2.1.'],
    seoTags: ['Pinterest pin size', 'Pinterest image dimensions', 'Pinterest pin preview'],
  },
  {
    id: 'pin-profile',
    platform: 'pinterest',
    name: 'Profile Previewer',
    shortName: 'Profile & Boards',
    kind: 'profile-avatar',
    description: 'Preview Pinterest circular profile picture and saved boards layout.',
    formats: [{ id: 'pin-dp', label: '400 × 400 Avatar (165px min)', width: 400, height: 400, ratioLabel: '1:1' }],
    safeZones: [
      {
        id: 'pin-dp-circle',
        label: 'Circular Avatar Safe',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Keep brand mark inside center 76% circle.',
      },
    ],
    safeNotes: ['Upload at 400 × 400+ for sharp retina rendering across profile and board headers.'],
    seoTags: ['Pinterest profile picture size', 'Pinterest profile preview'],
  },
];

export function getPlacementsForPlatform(platform: SocialPlatformId): PlacementSpec[] {
  return PLACEMENT_SPECS.filter((p) => p.platform === platform);
}

export function getPlacementById(id: string): PlacementSpec | undefined {
  return PLACEMENT_SPECS.find((p) => p.id === id);
}
