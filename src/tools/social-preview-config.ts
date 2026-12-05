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

export interface SafeZoneBox {
  id: string;
  label: string;
  shortLabel?: string;
  /** Normalized 0..1 coordinates relative to active canvas */
  x: number;
  y: number;
  w: number;
  h: number;
  tone: 'safe' | 'caution' | 'danger';
  shape?: 'rect' | 'circle';
  labelAnchor?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center-top';
  marginNote?: string;
}

export interface PixelMarginsSpec {
  left: number;
  top: number;
  right: number;
  bottom: number;
  label?: string;
  note?: string;
  extraBoxes?: SafeZoneBox[];
}

export interface FormatPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  ratioLabel: string;
  /** Exact pixel margins for this specific format (overrides placement default margins if present) */
  marginsPx?: PixelMarginsSpec;
}

export interface ResolvedSafeZone extends SafeZoneBox {
  px: {
    x: number;
    y: number;
    w: number;
    h: number;
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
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

function boxFromMargins(
  id: string,
  label: string,
  shortLabel: string,
  width: number,
  height: number,
  margins: PixelMarginsSpec,
  shape: 'rect' | 'circle' = 'rect'
): SafeZoneBox {
  const safeW = Math.max(1, width - margins.left - margins.right);
  const safeH = Math.max(1, height - margins.top - margins.bottom);
  return {
    id,
    label,
    shortLabel,
    x: Number((margins.left / width).toFixed(6)),
    y: Number((margins.top / height).toFixed(6)),
    w: Number((safeW / width).toFixed(6)),
    h: Number((safeH / height).toFixed(6)),
    tone: 'safe',
    shape,
    labelAnchor: 'top-left',
    marginNote: margins.note,
  };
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
    description: 'Arrange posts and preview how your Instagram profile grid looks.',
    formats: [
      {
        id: '3x4',
        label: '3:4 Grid (2025+)',
        width: 1080,
        height: 1440,
        ratioLabel: '3:4',
        marginsPx: {
          left: 54,
          top: 180,
          right: 54,
          bottom: 180,
          note: 'Top/Bottom 180px keeps your focal area safe inside both 3:4 and 1:1 grid crops.',
        },
      },
      {
        id: '1x1',
        label: '1:1 Classic Grid',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: {
          left: 60,
          top: 60,
          right: 60,
          bottom: 60,
          note: '60px outer breathing margin around square tiles.',
        },
      },
    ],
    supportsMultiUpload: true,
    safeZones: [
      {
        id: 'ig-grid-center',
        label: '1:1 Center Crop Safe',
        shortLabel: 'GRID SAFE',
        x: 0.05,
        y: 0.125,
        w: 0.9,
        h: 0.75,
        tone: 'safe',
        marginNote: 'Top/Bottom 180px keeps focal area safe inside both 3:4 & 1:1 grid crops.',
      },
    ],
    safeNotes: [
      'Instagram profile tiles display as 3:4 (1080×1440); keep key text inside the center 1:1 window so square previews never clip.',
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
      {
        id: '4x5',
        label: '4:5 Portrait',
        width: 1080,
        height: 1350,
        ratioLabel: '4:5',
        marginsPx: {
          left: 60,
          top: 60,
          right: 60,
          bottom: 60,
          note: '60px border padding avoids profile grid & mobile viewport edge clipping.',
        },
      },
      {
        id: '3x4',
        label: '3:4 Tall',
        width: 1080,
        height: 1440,
        ratioLabel: '3:4',
        marginsPx: {
          left: 60,
          top: 180,
          right: 60,
          bottom: 180,
          note: 'Top/Bottom 180px stays safe if cropped to 1:1 in older grids.',
        },
      },
      {
        id: '1x1',
        label: '1:1 Square',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: {
          left: 60,
          top: 60,
          right: 60,
          bottom: 60,
          note: '60px safe outer margin for square posts.',
        },
      },
      {
        id: '191x1',
        label: '1.91:1 Landscape',
        width: 1080,
        height: 566,
        ratioLabel: '1.91:1',
        marginsPx: {
          left: 60,
          top: 40,
          right: 60,
          bottom: 40,
          note: '40px top/bottom & 60px side margin for wide posts.',
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-post-safe',
        label: 'Core Safe Frame',
        shortLabel: 'POST SAFE',
        x: 60 / 1080,
        y: 60 / 1350,
        w: 960 / 1080,
        h: 1230 / 1350,
        tone: 'safe',
        marginNote: '60px border padding avoids profile grid & mobile viewport edge clipping.',
      },
    ],
    safeNotes: [
      '4:5 (1080×1350) and 3:4 (1080×1440) capture maximum vertical feed real estate.',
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
      {
        id: '4x5',
        label: '4:5 Carousel',
        width: 1080,
        height: 1350,
        ratioLabel: '4:5',
        marginsPx: {
          left: 60,
          top: 90,
          right: 60,
          bottom: 110,
          note: 'Top 90px clears slide badge (1/N); bottom 110px clears pagination dots.',
          extraBoxes: [
            {
              id: 'ig-car-counter',
              label: 'Slide Counter (1/N)',
              shortLabel: '1/N BADGE',
              x: 880 / 1080,
              y: 28 / 1350,
              w: 160 / 1080,
              h: 64 / 1350,
              tone: 'caution',
              labelAnchor: 'bottom-right',
            },
          ],
        },
      },
      {
        id: '3x4',
        label: '3:4 Carousel',
        width: 1080,
        height: 1440,
        ratioLabel: '3:4',
        marginsPx: {
          left: 60,
          top: 90,
          right: 60,
          bottom: 110,
          note: 'Top 90px clears slide badge; bottom 110px clears pagination dots.',
        },
      },
      {
        id: '1x1',
        label: '1:1 Carousel',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: {
          left: 60,
          top: 90,
          right: 60,
          bottom: 110,
          note: 'Top 90px clears slide badge; bottom 110px clears pagination dots.',
        },
      },
    ],
    supportsMultiUpload: true,
    safeZones: [
      {
        id: 'ig-car-safe',
        label: 'Carousel Safe Zone',
        shortLabel: 'SLIDE SAFE',
        x: 60 / 1080,
        y: 90 / 1350,
        w: 960 / 1080,
        h: 1150 / 1350,
        tone: 'safe',
        marginNote: 'Top 90px clears slide badge (1/N); bottom 110px clears pagination dots.',
      },
    ],
    safeNotes: [
      'Keep headlines clear of the top-right 1/N slide pill (90px) and bottom pagination dots (110px).',
    ],
    seoTags: ['Instagram carousel preview', 'carousel post preview', 'Instagram carousel size'],
  },
  {
    id: 'ig-reel',
    platform: 'instagram',
    name: 'Reel Previewer',
    shortName: 'Reels 9:16',
    kind: 'vertical-video',
    description: 'Preview 9:16 Reels with exact Instagram interface overlays and safe-area guides.',
    formats: [
      {
        id: '9x16',
        label: '9:16 Reel',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 65,
          top: 270,
          right: 65,
          bottom: 670,
          note: 'Top 270px header · Bottom 670px handle/captions/audio · Sides 65px · Watch lower-right icons.',
          extraBoxes: [
            {
              id: 'ig-reel-right-actions',
              label: 'Action Buttons Stack',
              shortLabel: 'ACTIONS UI',
              x: 880 / 1080,
              y: 840 / 1920,
              w: 135 / 1080,
              h: 410 / 1920,
              tone: 'caution',
              labelAnchor: 'bottom-right',
              marginNote: 'Like, Comment, Share & Repost icons sit here (right 135px column).',
            },
          ],
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-reel-safe',
        label: 'Reels Safe Zone',
        shortLabel: 'SAFE',
        x: 65 / 1080,
        y: 270 / 1920,
        w: 950 / 1080,
        h: 980 / 1920,
        tone: 'safe',
        marginNote: 'Top 270px header · Bottom 670px handle/captions/audio · Left/Right 65px.',
      },
      {
        id: 'ig-reel-right-actions',
        label: 'Action Buttons Stack',
        shortLabel: 'ACTIONS UI',
        x: 880 / 1080,
        y: 840 / 1920,
        w: 135 / 1080,
        h: 410 / 1920,
        tone: 'caution',
        labelAnchor: 'bottom-right',
        marginNote: 'Like, Comment, Share & Repost icons occupy lower-right ~135px column.',
      },
    ],
    safeNotes: [
      '2026 Reels spec (1080×1920): Main safe area is 950×980px (270px top, 670px bottom, 65px sides). Keep key elements clear of the lower-right action column.',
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
    formats: [
      {
        id: '9x16',
        label: '9:16 Story',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 65,
          top: 270,
          right: 65,
          bottom: 270,
          note: 'Top 270px progress & profile · Bottom 270px message reply tray · Sides 65px.',
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'ig-story-safe',
        label: 'Stories Safe Zone',
        shortLabel: 'SAFE',
        x: 65 / 1080,
        y: 270 / 1920,
        w: 950 / 1080,
        h: 1380 / 1920,
        tone: 'safe',
        marginNote: 'Top 270px progress & profile · Bottom 270px message reply tray.',
      },
    ],
    safeNotes: [
      'Leave 270px clear at the top and bottom (safe window 950×1380px) so stickers and text stay unblocked.',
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
      {
        id: 'dp',
        label: 'Profile DP (320×320)',
        width: 320,
        height: 320,
        ratioLabel: '1:1',
        marginsPx: { left: 38, top: 38, right: 39, bottom: 39, note: '12% circular crop padding.' },
      },
      {
        id: 'hl',
        label: 'Highlight Cover (1080×1920)',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 130,
          top: 550,
          right: 130,
          bottom: 550,
          note: 'Centered 820×820 circle appears as your Highlight icon.',
        },
      },
    ],
    safeZones: [
      {
        id: 'ig-dp-circle',
        label: 'Circular DP Safe Zone',
        shortLabel: 'CIRCLE SAFE',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Corners crop into a circle in feed, stories, and profile.',
      },
    ],
    safeNotes: [
      'Highlight covers upload at 1080×1920 and crop to the central circle on your profile.',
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
    description: 'Preview Page cover on Desktop (820×312) & Mobile 16:9 (560×303 safe) or Group covers.',
    formats: [
      {
        id: 'fb-cover-master',
        label: '851 × 315 Page Cover',
        width: 851,
        height: 315,
        ratioLabel: '2.7:1',
        marginsPx: {
          left: 146,
          top: 6,
          right: 145,
          bottom: 6,
          note: 'Mobile 16:9 crop keeps centered 560×303px visible (146px clipped on each side).',
          extraBoxes: [
            {
              id: 'fb-cover-dp-overlap',
              label: 'Desktop Avatar Overlap',
              shortLabel: 'AVATAR UI',
              x: 24 / 851,
              y: 235 / 315,
              w: 176 / 851,
              h: 80 / 315,
              tone: 'caution',
              labelAnchor: 'bottom-left',
            },
          ],
        },
      },
      {
        id: 'fb-group-cover',
        label: '1640 × 856 Group Cover',
        width: 1640,
        height: 856,
        ratioLabel: '1.91:1',
        marginsPx: {
          left: 0,
          top: 78,
          right: 0,
          bottom: 78,
          note: 'Top & bottom 78px clip slightly on desktop vs mobile group headers.',
        },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'fb-cover-safe',
        label: 'Mobile 16:9 + Desktop Safe',
        shortLabel: 'SAFE 560×303',
        x: 146 / 851,
        y: 6 / 315,
        w: 560 / 851,
        h: 303 / 315,
        tone: 'safe',
        marginNote: 'Mobile 16:9 crop keeps centered 560×303px visible (146px clipped per side).',
      },
    ],
    safeNotes: [
      'On 851×315 Page Covers, mobile crops 16:9 leaving a 560×303px safe center; desktop places the avatar bottom-left.',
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
    formats: [
      {
        id: 'fb-dp',
        label: '1080 × 1080 Avatar',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: { left: 130, top: 130, right: 129, bottom: 129, note: '12% outer circular ring.' },
      },
    ],
    safeZones: [
      {
        id: 'fb-dp-circle',
        label: 'Circular Crop Safe',
        shortLabel: 'CIRCLE SAFE',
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
      {
        id: 'fb-link',
        label: '1.91:1 Link / Feed',
        width: 1200,
        height: 630,
        ratioLabel: '1.91:1',
        marginsPx: { left: 72, top: 38, right: 72, bottom: 38, note: '6% border padding.' },
      },
      {
        id: 'fb-4x5',
        label: '4:5 Portrait',
        width: 1080,
        height: 1350,
        ratioLabel: '4:5',
        marginsPx: { left: 60, top: 60, right: 60, bottom: 60, note: '60px vertical feed padding.' },
      },
      {
        id: 'fb-1x1',
        label: '1:1 Square',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: { left: 60, top: 60, right: 60, bottom: 60, note: '60px square padding.' },
      },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'fb-post-safe',
        label: 'Feed Safe Margin',
        shortLabel: 'POST SAFE',
        x: 0.06,
        y: 0.06,
        w: 0.88,
        h: 0.88,
        tone: 'safe',
        marginNote: '6% edge safety prevents subtle mobile card rounding clips.',
      },
    ],
    safeNotes: ['1200×630 for shared links; 1080×1350 (4:5) maximizes mobile feed height.'],
    seoTags: ['Facebook post size', 'Facebook image dimensions', 'Facebook post preview', 'Facebook video size'],
  },
  {
    id: 'fb-vertical',
    platform: 'facebook',
    name: 'Story & Reel Previewer',
    shortName: 'Story & Reels',
    kind: 'vertical-video',
    description: 'Preview vertical 9:16 Facebook Stories and Reels with UI safe zones.',
    formats: [
      {
        id: '9x16',
        label: '9:16 Vertical',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 65,
          top: 270,
          right: 180,
          bottom: 460,
          note: 'Top 270px header · Right 180px actions · Left 65px · Bottom 460px caption/CTA.',
          extraBoxes: [
            {
              id: 'fb-vert-actions',
              label: 'Right Action Icons',
              shortLabel: 'ACTIONS UI',
              x: 900 / 1080,
              y: 1000 / 1920,
              w: 150 / 1080,
              h: 440 / 1920,
              tone: 'caution',
              labelAnchor: 'bottom-right',
            },
          ],
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'fb-vert-safe',
        label: 'FB Vertical Safe Zone',
        shortLabel: 'SAFE',
        x: 65 / 1080,
        y: 270 / 1920,
        w: 835 / 1080,
        h: 1190 / 1920,
        tone: 'safe',
        marginNote: 'Top 270px header · Right 180px actions · Left 65px · Bottom 460px caption/CTA.',
      },
    ],
    safeNotes: ['Keep headlines and faces inside 835×1190px above the bottom 460px caption & reaction bar.'],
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
    formats: [
      {
        id: 'yt-tv',
        label: '2560 × 1440 TV Master',
        width: 2560,
        height: 1440,
        ratioLabel: '16:9',
        marginsPx: {
          left: 507,
          top: 508,
          right: 507,
          bottom: 509,
          note: 'Always-safe 1546×423 center visible on Mobile, Tablet (1855×423), Desktop (2560×423), and TV.',
          extraBoxes: [
            {
              id: 'yt-desktop-band',
              label: 'Desktop Band (2560×423)',
              shortLabel: 'DESKTOP 2560×423',
              x: 0,
              y: 508 / 1440,
              w: 1,
              h: 423 / 1440,
              tone: 'caution',
              labelAnchor: 'top-left',
              marginNote: 'Visible across full desktop viewport.',
            },
            {
              id: 'yt-tablet-band',
              label: 'Tablet Band (1855×423)',
              shortLabel: 'TABLET 1855×423',
              x: 352 / 2560,
              y: 508 / 1440,
              w: 1855 / 2560,
              h: 423 / 1440,
              tone: 'caution',
              labelAnchor: 'bottom-right',
              marginNote: 'Visible on tablets.',
            },
          ],
        },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'yt-safe-center',
        label: 'Mobile & All-Device Safe (1546×423)',
        shortLabel: 'ALL DEVICES 1546×423',
        x: 507 / 2560,
        y: 508 / 1440,
        w: 1546 / 2560,
        h: 423 / 1440,
        tone: 'safe',
        labelAnchor: 'center-top',
        marginNote: 'Guaranteed visible on Mobile, Tablet, Desktop & TV.',
      },
      {
        id: 'yt-desktop-band',
        label: 'Desktop Band (2560×423)',
        shortLabel: 'DESKTOP 2560×423',
        x: 0,
        y: 508 / 1440,
        w: 1,
        h: 423 / 1440,
        tone: 'caution',
        labelAnchor: 'top-left',
        marginNote: 'Visible on wide desktop monitors.',
      },
    ],
    safeNotes: [
      'Upload 2560×1440 (TV). Place logos and text strictly inside the centered 1546×423px mobile/all-device safe box.',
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
    formats: [
      {
        id: 'yt-dp',
        label: '800 × 800 Avatar',
        width: 800,
        height: 800,
        ratioLabel: '1:1',
        marginsPx: { left: 96, top: 96, right: 96, bottom: 96, note: '12% outer circular ring.' },
      },
    ],
    safeZones: [
      {
        id: 'yt-dp-circle',
        label: 'Circular Crop Safe',
        shortLabel: 'CIRCLE SAFE',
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
    formats: [
      {
        id: 'yt-thumb',
        label: '1280 × 720 (16:9)',
        width: 1280,
        height: 720,
        ratioLabel: '16:9',
        marginsPx: {
          left: 51,
          top: 43,
          right: 51,
          bottom: 43,
          note: '4% side / 6% vertical safe margin; keep bottom-right clear of duration pill.',
          extraBoxes: [
            {
              id: 'yt-thumb-duration',
              label: 'Duration Badge',
              shortLabel: '12:48 UI',
              x: 1100 / 1280,
              y: 632 / 720,
              w: 156 / 1280,
              h: 64 / 720,
              tone: 'caution',
              labelAnchor: 'bottom-right',
            },
          ],
        },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'yt-thumb-safe',
        label: 'Thumbnail Safe Frame',
        shortLabel: 'SAFE',
        x: 51 / 1280,
        y: 43 / 720,
        w: 1178 / 1280,
        h: 634 / 720,
        tone: 'safe',
        marginNote: 'Avoid placing text in the bottom-right corner where the duration pill sits.',
      },
    ],
    safeNotes: ['Bottom-right corner (~156×64px) is covered by the video timestamp badge.'],
    seoTags: ['YouTube thumbnail preview', 'YouTube thumbnail size', 'YouTube thumbnail checker'],
  },
  {
    id: 'yt-shorts',
    platform: 'youtube',
    name: 'Shorts Previewer',
    shortName: 'Shorts 9:16',
    kind: 'vertical-video',
    description: 'Preview vertical YouTube Shorts with right action bar and bottom metadata overlay.',
    formats: [
      {
        id: '9x16',
        label: '9:16 Shorts',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 60,
          top: 220,
          right: 140,
          bottom: 420,
          note: 'Top 220px search/header · Right 140px actions · Left 60px · Bottom 420px title & subscribe.',
          extraBoxes: [
            {
              id: 'yt-shorts-actions',
              label: 'Shorts Action Stack',
              shortLabel: 'ACTIONS UI',
              x: 940 / 1080,
              y: 960 / 1920,
              w: 120 / 1080,
              h: 520 / 1920,
              tone: 'caution',
              labelAnchor: 'bottom-right',
            },
          ],
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'yt-shorts-safe',
        label: 'Shorts Safe Content Zone',
        shortLabel: 'SAFE',
        x: 60 / 1080,
        y: 220 / 1920,
        w: 880 / 1080,
        h: 1280 / 1920,
        tone: 'safe',
        marginNote: 'Top 220px search/header · Right 140px actions · Left 60px · Bottom 420px title, channel & audio.',
      },
    ],
    safeNotes: ['2026 Shorts spec (1080×1920): Central 880×1280px window clears top 220px header, bottom 420px UI & 140px right bar.'],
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
      {
        id: 'li-personal',
        label: 'Personal (1584×396)',
        width: 1584,
        height: 396,
        ratioLabel: '4:1',
        marginsPx: {
          left: 568,
          top: 55,
          right: 64,
          bottom: 56,
          note: 'Bottom-left 568×264px area overlaps circular DP on desktop & mobile.',
          extraBoxes: [
            {
              id: 'li-personal-avatar-overlap',
              label: 'Profile Avatar Overlap',
              shortLabel: 'AVATAR UI',
              x: 40 / 1584,
              y: 132 / 396,
              w: 480 / 1584,
              h: 264 / 396,
              tone: 'caution',
              labelAnchor: 'bottom-left',
            },
          ],
        },
      },
      {
        id: 'li-company',
        label: 'Company (1128×191)',
        width: 1128,
        height: 191,
        ratioLabel: '5.9:1',
        marginsPx: {
          left: 180,
          top: 24,
          right: 56,
          bottom: 24,
          note: 'Bottom-left ~180px overlaps the company logo card.',
          extraBoxes: [
            {
              id: 'li-company-logo-overlap',
              label: 'Company Logo Overlap',
              shortLabel: 'LOGO UI',
              x: 24 / 1128,
              y: 71 / 191,
              w: 140 / 1128,
              h: 120 / 191,
              tone: 'caution',
              labelAnchor: 'bottom-left',
            },
          ],
        },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'li-banner-safe',
        label: 'Right-Aligned Text Safe Zone',
        shortLabel: 'SAFE',
        x: 568 / 1584,
        y: 55 / 396,
        w: 952 / 1584,
        h: 285 / 396,
        tone: 'safe',
        marginNote: 'Bottom-left ~568×264px overlaps the profile avatar on mobile & desktop.',
      },
    ],
    safeNotes: ['Place taglines & CTAs on the right side so the bottom-left avatar/logo never covers them.'],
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
      {
        id: 'li-dp',
        label: 'Personal Circle (400×400)',
        width: 400,
        height: 400,
        ratioLabel: '1:1',
        marginsPx: { left: 40, top: 40, right: 40, bottom: 40, note: '10% circular DP ring.' },
      },
      {
        id: 'li-logo',
        label: 'Company Logo (300×300)',
        width: 300,
        height: 300,
        ratioLabel: '1:1',
        marginsPx: { left: 30, top: 30, right: 30, bottom: 30, note: '10% padding for square-rounded card.' },
      },
    ],
    safeZones: [
      {
        id: 'li-dp-safe',
        label: 'Avatar Safe Margin',
        shortLabel: 'SAFE',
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
      {
        id: 'li-4x5',
        label: '4:5 Portrait / PDF',
        width: 1080,
        height: 1350,
        ratioLabel: '4:5',
        marginsPx: { left: 76, top: 108, right: 75, bottom: 135, note: 'Bottom 135px clears PDF page nav bar.' },
      },
      {
        id: 'li-1x1',
        label: '1:1 Square',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: { left: 60, top: 60, right: 60, bottom: 110, note: 'Bottom 110px clears PDF page nav bar.' },
      },
      {
        id: 'li-link',
        label: '1.91:1 Landscape',
        width: 1200,
        height: 627,
        ratioLabel: '1.91:1',
        marginsPx: { left: 60, top: 44, right: 60, bottom: 44, note: 'Link & landscape feed card margin.' },
      },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'li-post-safe',
        label: 'Carousel / Feed Safe Zone',
        shortLabel: 'SAFE',
        x: 76 / 1080,
        y: 108 / 1350,
        w: 929 / 1080,
        h: 1107 / 1350,
        tone: 'safe',
        marginNote: 'Bottom bar shows PDF page counter on hover.',
      },
    ],
    safeNotes: ['4:5 (1080×1350) document carousels get maximum mobile feed height.'],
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
    formats: [
      {
        id: 'x-header',
        label: '1500 × 500 Header',
        width: 1500,
        height: 500,
        ratioLabel: '3:1',
        marginsPx: {
          left: 120,
          top: 70,
          right: 120,
          bottom: 120,
          note: 'Bottom-left overlaps circular avatar; top/bottom 60px crop on wider/narrower viewports.',
          extraBoxes: [
            {
              id: 'x-avatar-overlap',
              label: 'Avatar Overlap',
              shortLabel: 'AVATAR UI',
              x: 40 / 1500,
              y: 340 / 500,
              w: 280 / 1500,
              h: 160 / 500,
              tone: 'caution',
              labelAnchor: 'bottom-left',
            },
          ],
        },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'x-header-safe',
        label: 'Header Safe Area',
        shortLabel: 'SAFE',
        x: 120 / 1500,
        y: 70 / 500,
        w: 1260 / 1500,
        h: 310 / 500,
        tone: 'safe',
        marginNote: 'Bottom-left overlaps circular avatar; top/bottom edges crop on mobile.',
      },
    ],
    safeNotes: ['Avoid putting text in the bottom-left 280×160px zone behind the avatar or outer 70px top edge.'],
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
      {
        id: 'x-16x9',
        label: '16:9 Wide',
        width: 1600,
        height: 900,
        ratioLabel: '16:9',
        marginsPx: { left: 96, top: 72, right: 96, bottom: 72, note: 'Clean timeline framing.' },
      },
      {
        id: 'x-1x1',
        label: '1:1 Square',
        width: 1080,
        height: 1080,
        ratioLabel: '1:1',
        marginsPx: { left: 60, top: 60, right: 60, bottom: 60, note: 'Square timeline padding.' },
      },
      {
        id: 'x-4x5',
        label: '4:5 Portrait',
        width: 1080,
        height: 1350,
        ratioLabel: '4:5',
        marginsPx: { left: 60, top: 60, right: 60, bottom: 60, note: 'Portrait timeline padding.' },
      },
    ],
    supportsVideo: true,
    supportsMultiUpload: true,
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'x-post-safe',
        label: 'Timeline Crop Safe Zone',
        shortLabel: 'SAFE',
        x: 0.06,
        y: 0.08,
        w: 0.88,
        h: 0.84,
        tone: 'safe',
        marginNote: 'Multi-image grids crop tightly on mobile.',
      },
    ],
    safeNotes: ['16:9 (1600×900) displays uncropped in single-image timelines on both desktop and mobile.'],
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
    formats: [
      {
        id: '9x16',
        label: '9:16 TikTok',
        width: 1080,
        height: 1920,
        ratioLabel: '9:16',
        marginsPx: {
          left: 60,
          top: 200,
          right: 120,
          bottom: 440,
          note: 'Top 200px tabs · Right 120px actions · Left 60px · Bottom 440px caption, sound & nav.',
          extraBoxes: [
            {
              id: 'tt-actions',
              label: 'TikTok Right Actions',
              shortLabel: 'ACTIONS UI',
              x: 960 / 1080,
              y: 960 / 1920,
              w: 105 / 1080,
              h: 500 / 1920,
              tone: 'caution',
              labelAnchor: 'bottom-right',
            },
          ],
        },
      },
    ],
    supportsVideo: true,
    safeZones: [
      {
        id: 'tt-safe',
        label: 'TikTok Safe Zone',
        shortLabel: 'SAFE',
        x: 60 / 1080,
        y: 200 / 1920,
        w: 900 / 1080,
        h: 1280 / 1920,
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
    formats: [
      {
        id: 'tt-dp',
        label: '400 × 400 Avatar (200px min)',
        width: 400,
        height: 400,
        ratioLabel: '1:1',
        marginsPx: { left: 48, top: 48, right: 48, bottom: 48, note: '12% outer circular ring.' },
      },
    ],
    safeZones: [
      {
        id: 'tt-dp-circle',
        label: 'Circular Avatar Safe',
        shortLabel: 'CIRCLE SAFE',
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
      {
        id: 'pin-2x3',
        label: '2:3 Standard Pin',
        width: 1000,
        height: 1500,
        ratioLabel: '2:3',
        marginsPx: { left: 80, top: 120, right: 80, bottom: 150, note: 'Clears Save button & bottom source badge.' },
      },
      {
        id: 'pin-tall',
        label: '1:2.1 Tall Pin',
        width: 1000,
        height: 2100,
        ratioLabel: '1:2.1',
        marginsPx: { left: 80, top: 140, right: 80, bottom: 180, note: 'Avoid putting key copy in bottom 180px.' },
      },
      {
        id: 'pin-1x1',
        label: '1:1 Square',
        width: 1000,
        height: 1000,
        ratioLabel: '1:1',
        marginsPx: { left: 80, top: 90, right: 80, bottom: 100, note: 'Square Pin text margin.' },
      },
    ],
    supportsDesktopMobile: true,
    safeZones: [
      {
        id: 'pin-safe',
        label: 'Pin Text Safe Margin',
        shortLabel: 'PIN SAFE',
        x: 0.08,
        y: 0.08,
        w: 0.84,
        h: 0.82,
        tone: 'safe',
        marginNote: 'Top-right shows Save button on hover; bottom corners hold source domain.',
      },
    ],
    safeNotes: ['2:3 (1000×1500) never truncates in masonry grids; avoid ratios taller than 1:2.1.'],
    seoTags: ['Pinterest pin size', 'Pinterest image dimensions', 'Pinterest pin preview'],
  },
  {
    id: 'pin-profile',
    platform: 'pinterest',
    name: 'Profile Previewer',
    shortName: 'Profile & Boards',
    kind: 'profile-avatar',
    description: 'Preview Pinterest circular profile picture and saved boards layout.',
    formats: [
      {
        id: 'pin-dp',
        label: '400 × 400 Avatar (165px min)',
        width: 400,
        height: 400,
        ratioLabel: '1:1',
        marginsPx: { left: 48, top: 48, right: 48, bottom: 48, note: '12% outer circular ring.' },
      },
    ],
    safeZones: [
      {
        id: 'pin-dp-circle',
        label: 'Circular Avatar Safe',
        shortLabel: 'CIRCLE SAFE',
        x: 0.12,
        y: 0.12,
        w: 0.76,
        h: 0.76,
        tone: 'safe',
        shape: 'circle',
        marginNote: 'Keep brand mark inside center 76% circle.',
      },
    ],
    safeNotes: ['Upload 400×400+ for sharp retina rendering across profile and board headers.'],
    seoTags: ['Pinterest profile picture size', 'Pinterest profile preview'],
  },
];

export function resolveSafeZonesForFormat(
  placement: PlacementSpec,
  format: FormatPreset
): ResolvedSafeZone[] {
  const { width, height } = format;

  const toResolved = (zone: SafeZoneBox): ResolvedSafeZone => {
    const left = Math.round(zone.x * width);
    const top = Math.round(zone.y * height);
    const w = Math.round(zone.w * width);
    const h = Math.round(zone.h * height);
    return {
      ...zone,
      px: {
        x: left,
        y: top,
        w,
        h,
        left,
        top,
        right: Math.max(0, width - (left + w)),
        bottom: Math.max(0, height - (top + h)),
      },
    };
  };

  if (format.marginsPx) {
    const primaryTemplate = placement.safeZones[0];
    const shape = primaryTemplate?.shape ?? 'rect';
    const primaryBox = boxFromMargins(
      primaryTemplate?.id ?? `${placement.id}-safe`,
      primaryTemplate?.label ?? 'Safe Zone',
      primaryTemplate?.shortLabel ?? 'SAFE',
      width,
      height,
      format.marginsPx,
      shape
    );
    const extras = format.marginsPx.extraBoxes ?? [];
    return [primaryBox, ...extras].map(toResolved);
  }

  return placement.safeZones.map(toResolved);
}

export function getPlacementsForPlatform(platform: SocialPlatformId): PlacementSpec[] {
  return PLACEMENT_SPECS.filter((p) => p.platform === platform);
}

export function getPlacementById(id: string): PlacementSpec | undefined {
  return PLACEMENT_SPECS.find((p) => p.id === id);
}
