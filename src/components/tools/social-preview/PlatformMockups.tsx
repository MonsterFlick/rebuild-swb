'use client';

import * as React from 'react';
import {
  resolveSafeZonesForFormat,
  type FormatPreset,
  type PlacementSpec,
} from '@/tools/social-preview-config';
import type { CropTransform } from '@/tools/social-preview-export';
import { SafeAreaOverlay } from '@/components/tools/social-preview/SafeAreaOverlay';
import { ArrowUpRightIcon, MessageCircleIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

export interface MediaAssetItem {
  id: string;
  url: string;
  isVideo: boolean;
  name: string;
}

interface MediaSurfaceProps {
  media: MediaAssetItem | null;
  crop: CropTransform;
  onCropChange?: (next: CropTransform) => void;
  mediaRef?: React.RefObject<HTMLImageElement | HTMLVideoElement | null>;
  className?: string;
}

function HeartIconSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-[3.8cqw] w-[3.8cqw] max-h-4 max-w-4 min-h-3 min-w-3', className)}
    >
      <path d="M12 20.5s-7.5-4.7-9.5-9.2C1 7.9 3.1 4.5 6.8 4.5c2.1 0 3.9 1.1 5.2 2.8 1.3-1.7 3.1-2.8 5.2-2.8 3.7 0 5.8 3.4 4.3 6.8-2 4.5-9.5 9.2-9.5 9.2Z" />
    </svg>
  );
}

export function InteractiveMediaSurface({
  media,
  crop,
  onCropChange,
  mediaRef,
  className,
}: MediaSurfaceProps) {
  const dragRef = React.useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });
  const [dragging, setDragging] = React.useState(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onCropChange) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: crop.panX,
      origPanY: crop.panY,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !onCropChange) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    onCropChange({
      ...crop,
      panX: Math.max(-100, Math.min(100, Math.round(dragRef.current.origPanX + dx * 0.75))),
      panY: Math.max(-100, Math.min(100, Math.round(dragRef.current.origPanY + dy * 0.75))),
    });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    dragRef.current.active = false;
    setDragging(false);
  };

  const posX = 50 - crop.panX * 0.5;
  const posY = 50 - crop.panY * 0.5;
  const mediaStyle: React.CSSProperties = {
    objectPosition: `${posX}% ${posY}%`,
    transformOrigin: `${posX}% ${posY}%`,
    transform: `scale(${crop.zoom})`,
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ touchAction: 'none' }}
      className={cn(
        'relative h-full w-full overflow-hidden bg-ink select-none',
        onCropChange && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
        className
      )}
    >
      {media ? (
        media.isVideo ? (
          <video
            ref={mediaRef as React.RefObject<HTMLVideoElement | null>}
            src={media.url}
            autoPlay
            loop
            muted
            playsInline
            style={mediaStyle}
            className="pointer-events-none h-full w-full object-cover"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            ref={mediaRef as React.RefObject<HTMLImageElement | null>}
            src={media.url}
            alt={media.name}
            draggable={false}
            style={mediaStyle}
            className="pointer-events-none h-full w-full object-cover"
          />
        )
      ) : (
        <div
          style={mediaStyle}
          className="pointer-events-none relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2E1065] via-[#6D28D9] to-[#140E24] p-6 text-center text-alabaster"
        >
          <span className="rounded-full border border-alabaster/25 bg-alabaster/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] uppercase">
            Sample Creative
          </span>
          <div className="mt-3 font-sans text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">
            SoWeBuild Studio
          </div>
          <p className="mt-1 max-w-[220px] text-xs text-alabaster/75">
            Upload your image or video, or drag here to test safe zones.
          </p>
        </div>
      )}
    </div>
  );
}

interface PlatformPreviewStageProps {
  placement: PlacementSpec;
  format: FormatPreset;
  mediaList: MediaAssetItem[];
  activeSlide: number;
  onSelectSlide: (idx: number) => void;
  onReorderGrid?: (from: number, to: number) => void;
  crop: CropTransform;
  onCropChange: (next: CropTransform) => void;
  showSafeGuides: boolean;
  showUiOverlay: boolean;
  deviceMode: 'desktop' | 'mobile';
  mediaRef: React.RefObject<HTMLImageElement | HTMLVideoElement | null>;
}

export function PlatformPreviewStage({
  placement,
  format,
  mediaList,
  activeSlide,
  onSelectSlide,
  onReorderGrid,
  crop,
  onCropChange,
  showSafeGuides,
  showUiOverlay,
  deviceMode,
  mediaRef,
}: PlatformPreviewStageProps) {
  const currentMedia = mediaList[activeSlide] ?? mediaList[0] ?? null;
  const [draggedIdx, setDraggedIdx] = React.useState<number | null>(null);
  const resolvedZones = React.useMemo(
    () => resolveSafeZonesForFormat(placement, format),
    [placement, format]
  );
  const primaryZone = resolvedZones[0];
  const cautionZones = resolvedZones.filter((z) => z.tone === 'caution');

  // 1. INSTAGRAM GRID PLANNER (Drag-and-Drop Reorderable)
  if (placement.kind === 'grid-planner') {
    const slots = Array.from({ length: 9 }, (_, i) => mediaList[i] ?? null);
    const tileAspect = format.id === '3x4' ? 'aspect-[3/4]' : 'aspect-square';

    return (
      <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[24px] border border-hairline bg-pure shadow-[var(--shadow-card)]">
        <div className="border-b border-hairline bg-alabaster/60 px-4 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline bg-ink font-mono text-xs font-bold text-alabaster">
              SWB
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-sans text-sm font-extrabold text-ink">sowebuild.in</div>
              <div className="mt-0.5 flex gap-4 font-mono text-[10px] text-charcoal">
                <span>
                  <strong className="text-ink">{mediaList.length || 9}</strong> posts
                </span>
                <span>
                  <strong className="text-ink">12.4K</strong> followers
                </span>
              </div>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-charcoal">
            Digital Product &amp; Software Studio · Drag tiles to reorder
          </p>
        </div>

        <div className="grid grid-cols-3 gap-[2px] bg-pure p-[2px]">
          {slots.map((slot, idx) => (
            <div
              key={idx}
              draggable={Boolean(slot)}
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => {
                if (slot) e.preventDefault();
              }}
              onDrop={() => {
                if (draggedIdx !== null && draggedIdx !== idx && onReorderGrid && slot) {
                  onReorderGrid(draggedIdx, idx);
                }
                setDraggedIdx(null);
              }}
              onClick={() => slot && onSelectSlide(idx)}
              className={cn(
                'group relative overflow-hidden bg-alabaster',
                tileAspect,
                slot && 'cursor-grab active:cursor-grabbing',
                idx === activeSlide && slot && 'ring-2 ring-brand ring-inset'
              )}
            >
              {slot ? (
                <>
                  {slot.isVideo ? (
                    <video src={slot.url} muted playsInline className="h-full w-full object-cover" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={slot.url} alt="" className="h-full w-full object-cover" />
                  )}
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-[10px] font-semibold text-muted">
                  0{idx + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. VERTICAL VIDEO (Reels, Stories, FB Vertical, YT Shorts, TikTok) — 1:1 Coordinate-Locked @container
  if (placement.kind === 'vertical-video') {
    const isStory = placement.id === 'ig-story';
    const isTikTok = placement.platform === 'tiktok';
    const isShorts = placement.id === 'yt-shorts';

    const topPct = primaryZone ? (primaryZone.px.top / format.height) * 100 : 14;
    const bottomPct = primaryZone ? (primaryZone.px.bottom / format.height) * 100 : 34;
    const leftPct = primaryZone ? (primaryZone.px.left / format.width) * 100 : 6;
    const actionBox = cautionZones[0];

    return (
      <div className="mx-auto w-full max-w-[390px] rounded-[32px] border border-hairline bg-pure p-2.5 shadow-[var(--shadow-elevated)]">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[24px] bg-ink [container-type:inline-size]">
          <InteractiveMediaSurface
            media={currentMedia}
            crop={crop}
            onCropChange={onCropChange}
            mediaRef={mediaRef}
          />
          <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />

          {showUiOverlay && (
            <div className="pointer-events-none absolute inset-0 z-10 text-alabaster">
              {isStory ? (
                <>
                  <div
                    style={{ height: `${topPct}%`, paddingInline: `${leftPct}%` }}
                    className="absolute inset-x-0 top-0 flex flex-col justify-center gap-[2cqw] bg-gradient-to-b from-ink/65 to-transparent"
                  >
                    <div className="flex gap-1">
                      <span className="h-0.5 flex-1 rounded-full bg-pure" />
                      <span className="h-0.5 flex-1 rounded-full bg-pure/35" />
                      <span className="h-0.5 flex-1 rounded-full bg-pure/35" />
                    </div>
                    <div className="flex items-center gap-[2cqw]">
                      <span className="h-[7cqw] w-[7cqw] rounded-full bg-brand/90 ring-1 ring-pure/50" />
                      <span className="font-sans text-[3.3cqw] font-bold drop-shadow">
                        sowebuild.in
                      </span>
                      <span className="font-mono text-[2.6cqw] text-alabaster/75">2h</span>
                    </div>
                  </div>
                  <div
                    style={{ height: `${bottomPct}%`, paddingInline: `${leftPct}%` }}
                    className="absolute inset-x-0 bottom-0 flex items-center gap-[2cqw] bg-gradient-to-t from-ink/70 to-transparent"
                  >
                    <div className="flex-1 rounded-full border border-pure/45 bg-ink/35 px-[3.5cqw] py-[2cqw] text-[3cqw] text-alabaster/80">
                      Send message...
                    </div>
                    <span className="flex h-[8cqw] w-[8cqw] items-center justify-center rounded-full border border-pure/45 bg-ink/35">
                      <HeartIconSvg />
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {/* Exact Top Header Zone */}
                  <div
                    style={{ height: `${topPct}%`, paddingInline: `${leftPct}%` }}
                    className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-ink/60 to-transparent"
                  >
                    {isTikTok ? (
                      <div className="flex w-full justify-center gap-[5cqw] font-sans text-[3.4cqw] font-bold drop-shadow">
                        <span className="text-alabaster/65">Following</span>
                        <span className="border-b-2 border-pure pb-0.5">For You</span>
                      </div>
                    ) : (
                      <>
                        <span className="font-sans text-[3.6cqw] font-bold drop-shadow">
                          {isShorts ? 'Shorts' : 'Reels'}
                        </span>
                        <span className="rounded-full bg-ink/50 px-[2.5cqw] py-[0.8cqw] font-mono text-[2.6cqw]">
                          {format.ratioLabel}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Exact Right Action Buttons Zone */}
                  {actionBox && (
                    <div
                      style={{
                        left: `${actionBox.x * 100}%`,
                        top: `${actionBox.y * 100}%`,
                        width: `${actionBox.w * 100}%`,
                        height: `${actionBox.h * 100}%`,
                      }}
                      className="absolute flex flex-col items-center justify-center gap-[3.5cqw] font-mono text-[2.6cqw] font-bold drop-shadow"
                    >
                      <div className="flex flex-col items-center gap-[0.5cqw]">
                        <span className="flex h-[7.5cqw] w-[7.5cqw] items-center justify-center rounded-full bg-ink/45">
                          <HeartIconSvg />
                        </span>
                        <span>24.8K</span>
                      </div>
                      <div className="flex flex-col items-center gap-[0.5cqw]">
                        <span className="flex h-[7.5cqw] w-[7.5cqw] items-center justify-center rounded-full bg-ink/45">
                          <MessageCircleIcon size={14} />
                        </span>
                        <span>412</span>
                      </div>
                      <div className="flex flex-col items-center gap-[0.5cqw]">
                        <span className="flex h-[7.5cqw] w-[7.5cqw] items-center justify-center rounded-full bg-ink/45">
                          <ArrowUpRightIcon size={14} />
                        </span>
                        <span>Share</span>
                      </div>
                    </div>
                  )}

                  {/* Exact Bottom Caption, Audio & Navigation Zone */}
                  <div
                    style={{ height: `${bottomPct}%`, paddingInline: `${leftPct}%` }}
                    className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-ink/85 via-ink/45 to-transparent pb-[4cqw]"
                  >
                    <div className="max-w-[78%] space-y-[1.5cqw] drop-shadow">
                      <div className="flex items-center gap-[2cqw]">
                        <span className="h-[7cqw] w-[7cqw] rounded-full bg-brand" />
                        <span className="font-sans text-[3.3cqw] font-bold">@sowebuild.in</span>
                        <span className="rounded border border-pure/50 px-[2cqw] py-[0.5cqw] font-mono text-[2.4cqw] font-bold">
                          {isShorts ? 'Subscribe' : 'Follow'}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-[2.9cqw] leading-snug text-alabaster/90">
                        Keep key text, logos &amp; faces above the caption, audio &amp; nav bar.
                      </p>
                      <div className="font-mono text-[2.5cqw] text-alabaster/75">
                        Original Audio · sowebuild.in
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. PROFILE AVATAR PREVIEW
  if (placement.kind === 'profile-avatar') {
    const isLinkedInLogo = placement.id === 'li-avatar' && format.id === 'li-logo';
    return (
      <div className="mx-auto w-full max-w-[440px] rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              'relative h-48 w-48 overflow-hidden border border-hairline shadow-[var(--shadow-subtle)]',
              isLinkedInLogo ? 'rounded-[24px]' : 'rounded-full'
            )}
          >
            <InteractiveMediaSurface
              media={currentMedia}
              crop={crop}
              onCropChange={onCropChange}
              mediaRef={mediaRef}
            />
            <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />
          </div>

          {showUiOverlay && (
            <div className="mt-5 w-full border-t border-hairline pt-4">
              <div className="font-mono text-[10px] font-bold text-muted uppercase">
                Live Size Comparison
              </div>
              <div className="mt-3 flex items-center justify-center gap-6">
                {[56, 40, 28].map((sz) => (
                  <div key={sz} className="flex flex-col items-center gap-1">
                    <div
                      style={{ width: sz, height: sz }}
                      className={cn(
                        'overflow-hidden border border-hairline bg-ink',
                        isLinkedInLogo ? 'rounded-[8px]' : 'rounded-full'
                      )}
                    >
                      {currentMedia && !currentMedia.isVideo && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={currentMedia.url} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <span className="font-mono text-[9px] text-muted">{sz}px</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. BANNERS (True FB Mobile Crop, LinkedIn Avatar Overlap % & YouTube TV/Desktop/Tablet/Mobile)
  if (placement.kind === 'banner') {
    const isFbMobileCrop =
      placement.id === 'fb-cover' && format.id === 'fb-cover-master' && deviceMode === 'mobile';
    const isYtMobileCrop = placement.id === 'yt-banner' && deviceMode === 'mobile';
    const overlapBox = cautionZones[0];

    return (
      <div
        className={cn(
          'mx-auto overflow-hidden rounded-[22px] border border-hairline bg-pure shadow-[var(--shadow-card)] transition-all',
          isFbMobileCrop ? 'max-w-[380px]' : 'w-full'
        )}
      >
        <div
          style={{
            aspectRatio: isFbMobileCrop
              ? '560 / 303'
              : `${format.width} / ${format.height}`,
          }}
          className="relative w-full [container-type:inline-size]"
        >
          <InteractiveMediaSurface
            media={currentMedia}
            crop={crop}
            onCropChange={onCropChange}
            mediaRef={mediaRef}
          />
          {!isFbMobileCrop && (
            <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />
          )}

          {/* FB Mobile shows exact 560x303 safe-center border when Guides are active */}
          {isFbMobileCrop && showSafeGuides && (
            <div className="pointer-events-none absolute inset-0 z-20 border-2 border-dashed border-[#10B981]">
              <span className="absolute top-2 left-2 rounded-full bg-[#140E24]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold text-[#6EE7B7]">
                MOBILE 16:9 CROP · 560×303
              </span>
            </div>
          )}

          {/* YouTube Mobile Center Crop Mask (1546x423 inside 2560x1440) */}
          {isYtMobileCrop && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <div className="h-[29.38%] w-[60.39%] border-2 border-pure/85 shadow-[0_0_0_9999px_rgba(20,14,36,0.52)]" />
            </div>
          )}

          {/* Coordinate-locked Avatar/Logo Overlap inside banner (Desktop LinkedIn/X/FB) */}
          {showUiOverlay && overlapBox && !isFbMobileCrop && (
            <div
              style={{
                left: `${overlapBox.x * 100}%`,
                top: `${overlapBox.y * 100}%`,
                width: `${overlapBox.w * 100}%`,
                height: `${overlapBox.h * 100}%`,
              }}
              className="pointer-events-none absolute z-10 flex items-end justify-start"
            >
              <div
                className={cn(
                  'flex h-[82%] aspect-square items-center justify-center border-[3px] border-pure bg-ink font-mono text-[2cqw] font-bold text-alabaster shadow-sm',
                  format.id === 'li-company' ? 'rounded-[12px]' : 'rounded-full'
                )}
              >
                SWB
              </div>
            </div>
          )}
        </div>

        {showUiOverlay && (
          <div
            className={cn(
              'relative flex items-center justify-between gap-4 border-t border-hairline bg-pure px-5 py-3.5',
              isFbMobileCrop && 'flex-col text-center'
            )}
          >
            {isFbMobileCrop ? (
              <>
                <div className="-mt-10 flex h-16 w-16 items-center justify-center rounded-full border-4 border-pure bg-ink font-mono text-xs font-bold text-alabaster shadow-sm">
                  SWB
                </div>
                <div>
                  <div className="font-sans text-sm font-extrabold text-ink">SoWeBuild Studio</div>
                  <div className="font-mono text-[10px] text-muted">
                    Mobile 16:9 Cover Crop (560×303px visible center)
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="font-sans text-sm font-extrabold text-ink">SoWeBuild Studio</div>
                  <div className="font-mono text-[10px] text-muted">
                    {deviceMode === 'mobile' ? 'Mobile Header Preview' : 'Desktop Header Preview'} ·{' '}
                    {format.width}×{format.height}
                  </div>
                </div>
                <span className="rounded-full bg-ink px-3.5 py-1 font-mono text-[10px] font-bold text-alabaster">
                  Follow
                </span>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  // 5. YOUTUBE THUMBNAIL (Coordinate-Locked Duration Pill)
  if (placement.kind === 'thumbnail') {
    const durationBox = cautionZones[0];
    return (
      <div className="mx-auto w-full max-w-[560px] space-y-4">
        <div className="overflow-hidden rounded-[20px] border border-hairline bg-pure shadow-[var(--shadow-card)]">
          <div className="relative aspect-video w-full [container-type:inline-size]">
            <InteractiveMediaSurface
              media={currentMedia}
              crop={crop}
              onCropChange={onCropChange}
              mediaRef={mediaRef}
            />
            <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />
            {showUiOverlay && (
              <div
                style={
                  durationBox
                    ? {
                        left: `${durationBox.x * 100}%`,
                        top: `${durationBox.y * 100}%`,
                        width: `${durationBox.w * 100}%`,
                        height: `${durationBox.h * 100}%`,
                      }
                    : undefined
                }
                className="pointer-events-none absolute right-2.5 bottom-2.5 z-10 flex items-center justify-center"
              >
                <span className="rounded-[5px] bg-ink/92 px-[2cqw] py-[0.8cqw] font-mono text-[2.6cqw] font-bold text-alabaster">
                  12:48
                </span>
              </div>
            )}
          </div>
          {showUiOverlay && (
            <div className="flex gap-3 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[10px] font-bold text-alabaster">
                SWB
              </div>
              <div className="min-w-0">
                <div className="line-clamp-1 font-sans text-sm font-bold text-ink">
                  How We Engineer Edge Software at Zero Monthly Cost
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-muted">
                  SoWeBuild · 48K views · 2 days ago
                </div>
              </div>
            </div>
          )}
        </div>

        {showUiOverlay && (
          <div className="flex items-center gap-3 rounded-[16px] border border-hairline bg-pure p-3">
            <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-[10px] bg-ink">
              {currentMedia && !currentMedia.isVideo && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={currentMedia.url} alt="" className="h-full w-full object-cover" />
              )}
              <span className="absolute right-1 bottom-1 rounded bg-ink/90 px-1 py-0.2 font-mono text-[9px] font-bold text-alabaster">
                12:48
              </span>
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[9px] font-bold text-brand-deep uppercase">
                WATCH NEXT SIDEBAR SIZE (168×94)
              </div>
              <div className="mt-0.5 line-clamp-2 font-sans text-xs font-bold text-ink">
                Check headline readability at compact sidebar scale.
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 6. MULTI-IMAGE / CAROUSEL / STANDARD FEED CARD
  const isCarousel = placement.kind === 'carousel';
  const showMultiGrid = placement.kind === 'multi-image' && mediaList.length > 1;
  const counterBox = cautionZones[0];

  return (
    <div
      className={cn(
        'mx-auto w-full overflow-hidden rounded-[22px] border border-hairline bg-pure shadow-[var(--shadow-card)]',
        deviceMode === 'mobile' ? 'max-w-[380px]' : 'max-w-[460px]'
      )}
    >
      {showUiOverlay && (
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-mono text-[10px] font-bold text-alabaster">
              SWB
            </div>
            <div>
              <div className="font-sans text-xs font-bold text-ink">sowebuild.in</div>
              <div className="font-mono text-[9px] text-muted">
                {placement.platform.toUpperCase()} · {format.ratioLabel}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs text-muted">···</span>
        </div>
      )}

      {showMultiGrid ? (
        <div className="grid grid-cols-2 gap-1 bg-pure p-1">
          {mediaList.slice(0, 4).map((item, idx) => (
            <div key={item.id} className="relative aspect-square overflow-hidden bg-ink">
              {item.isVideo ? (
                <video src={item.url} muted playsInline className="h-full w-full object-cover" />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={item.url} alt="" className="h-full w-full object-cover" />
              )}
              {idx === 3 && mediaList.length > 4 && (
                <div className="absolute inset-0 flex items-center justify-center bg-ink/65 font-mono text-lg font-bold text-alabaster">
                  +{mediaList.length - 4}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{ aspectRatio: `${format.width} / ${format.height}` }}
          className="relative w-full max-h-[540px]"
        >
          <InteractiveMediaSurface
            media={currentMedia}
            crop={crop}
            onCropChange={onCropChange}
            mediaRef={mediaRef}
          />
          <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />

          {isCarousel && (
            <>
              {counterBox && showUiOverlay && (
                <div
                  style={{
                    left: `${counterBox.x * 100}%`,
                    top: `${counterBox.y * 100}%`,
                    width: `${counterBox.w * 100}%`,
                    height: `${counterBox.h * 100}%`,
                  }}
                  className="pointer-events-none absolute z-10 flex items-center justify-center"
                >
                  <span className="rounded-full bg-ink/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-alabaster">
                    {activeSlide + 1}/{Math.max(1, mediaList.length)}
                  </span>
                </div>
              )}
              {mediaList.length > 1 && activeSlide > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectSlide(activeSlide - 1)}
                  className="absolute top-1/2 left-2.5 z-20 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/75 font-mono text-xs font-bold text-alabaster"
                >
                  &larr;
                </button>
              )}
              {mediaList.length > 1 && activeSlide < mediaList.length - 1 && (
                <button
                  type="button"
                  onClick={() => onSelectSlide(activeSlide + 1)}
                  className="absolute top-1/2 right-2.5 z-20 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/75 font-mono text-xs font-bold text-alabaster"
                >
                  &rarr;
                </button>
              )}
            </>
          )}
        </div>
      )}

      {showUiOverlay && (
        <div className="space-y-1.5 border-t border-hairline px-4 py-3">
          {isCarousel && mediaList.length > 1 && (
            <div className="flex justify-center gap-1 pb-1">
              {mediaList.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    idx === activeSlide ? 'w-4 bg-brand' : 'w-1.5 bg-hairline'
                  )}
                />
              ))}
            </div>
          )}
          <div className="flex items-center justify-between font-mono text-[11px] text-charcoal">
            <span className="inline-flex items-center gap-3">
              <HeartIconSvg />
              <MessageCircleIcon size={14} />
              <ArrowUpRightIcon size={14} />
            </span>
            <span className="text-muted">
              {format.width}×{format.height}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
