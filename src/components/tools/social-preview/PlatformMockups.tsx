'use client';

import * as React from 'react';
import type { FormatPreset, PlacementSpec } from '@/tools/social-preview-config';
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

function HeartIconSvg() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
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

  // objectPosition pans hidden cropped edges smoothly at zoom = 1; transformOrigin + scale zooms around that focus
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
          style={{
            transformOrigin: `${posX}% ${posY}%`,
            transform: `translate3d(${crop.panX * 0.18}%, ${crop.panY * 0.18}%, 0) scale(${crop.zoom})`,
          }}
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

  // 2. VERTICAL VIDEO (Reels, Stories, FB Vertical, YT Shorts, TikTok)
  if (placement.kind === 'vertical-video') {
    const isStory = placement.id === 'ig-story';
    const isTikTok = placement.platform === 'tiktok';
    const isShorts = placement.id === 'yt-shorts';

    return (
      <div className="mx-auto w-full max-w-[390px] rounded-[32px] border border-hairline bg-pure p-2.5 shadow-[var(--shadow-elevated)]">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[24px] bg-ink">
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
                  <div className="absolute inset-x-0 top-0 flex h-[14%] flex-col justify-center gap-2 bg-gradient-to-b from-ink/60 to-transparent px-4">
                    <div className="flex gap-1">
                      <span className="h-0.5 flex-1 rounded-full bg-pure" />
                      <span className="h-0.5 flex-1 rounded-full bg-pure/35" />
                      <span className="h-0.5 flex-1 rounded-full bg-pure/35" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-7 w-7 rounded-full bg-brand/90 ring-1 ring-pure/50" />
                      <span className="font-sans text-xs font-bold drop-shadow">sowebuild.in</span>
                      <span className="font-mono text-[10px] text-alabaster/75">2h</span>
                    </div>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex h-[14%] items-center gap-2 bg-gradient-to-t from-ink/65 to-transparent px-4">
                    <div className="flex-1 rounded-full border border-pure/45 bg-ink/35 px-3.5 py-2 text-[11px] text-alabaster/80">
                      Send message...
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-pure/45 bg-ink/35">
                      <HeartIconSvg />
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {/* Top Header Zone (~11-14%) */}
                  <div className="absolute inset-x-0 top-0 flex h-[13%] items-center justify-between bg-gradient-to-b from-ink/55 to-transparent px-4 pt-2">
                    {isTikTok ? (
                      <div className="flex w-full justify-center gap-4 font-sans text-xs font-bold drop-shadow">
                        <span className="text-alabaster/65">Following</span>
                        <span className="border-b-2 border-pure pb-0.5">For You</span>
                      </div>
                    ) : (
                      <>
                        <span className="font-sans text-sm font-bold drop-shadow">
                          {isShorts ? 'Shorts' : 'Reels'}
                        </span>
                        <span className="rounded-full bg-ink/50 px-2.5 py-0.5 font-mono text-[10px]">
                          {format.ratioLabel}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Right Action Stack aligned with Safe-Zone Action Column */}
                  <div
                    className={cn(
                      'absolute flex flex-col items-center justify-center gap-3 font-mono text-[10px] font-bold drop-shadow',
                      placement.id === 'ig-reel'
                        ? 'top-[43.75%] right-[6.02%] h-[21.35%] w-[12.5%]'
                        : isShorts
                          ? 'right-[2.5%] bottom-[23%] w-[11%]'
                          : isTikTok
                            ? 'right-[2%] bottom-[24%] w-[10%]'
                            : 'right-[3%] bottom-[25%] w-[12%]'
                    )}
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/45">
                        <HeartIconSvg />
                      </span>
                      <span>24.8K</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/45">
                        <MessageCircleIcon size={14} />
                      </span>
                      <span>412</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/45">
                        <ArrowUpRightIcon size={14} />
                      </span>
                      <span>Share</span>
                    </div>
                  </div>

                  {/* Bottom Caption, Audio & Nav Zone */}
                  <div
                    className={cn(
                      'absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-ink/80 via-ink/40 to-transparent px-4 pb-4',
                      isShorts
                        ? 'h-[21.88%]'
                        : isTikTok
                          ? 'h-[22.92%]'
                          : placement.id === 'fb-vertical'
                            ? 'h-[23.96%]'
                            : 'h-[34.9%]'
                    )}
                  >
                    <div className="max-w-[78%] space-y-1.5 drop-shadow">
                      <div className="flex items-center gap-2">
                        <span className="h-7 w-7 rounded-full bg-brand" />
                        <span className="font-sans text-xs font-bold">@sowebuild.in</span>
                        <span className="rounded border border-pure/50 px-2 py-0.5 font-mono text-[9px] font-bold">
                          {isShorts ? 'Subscribe' : 'Follow'}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs leading-snug text-alabaster/90">
                        Keep key text, logos &amp; faces above the caption, audio bar, and bottom navigation.
                      </p>
                      <div className="font-mono text-[10px] text-alabaster/75">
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

  // 4. BANNERS
  if (placement.kind === 'banner') {
    const aspectStyle =
      deviceMode === 'mobile' && placement.id === 'fb-cover'
        ? 'aspect-[16/9] max-w-[380px]'
        : 'w-full';

    return (
      <div
        className={cn(
          'mx-auto overflow-hidden rounded-[22px] border border-hairline bg-pure shadow-[var(--shadow-card)]',
          aspectStyle
        )}
      >
        <div
          style={{ aspectRatio: `${format.width} / ${format.height}` }}
          className="relative w-full"
        >
          <InteractiveMediaSurface
            media={currentMedia}
            crop={crop}
            onCropChange={onCropChange}
            mediaRef={mediaRef}
          />
          <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />

          {showUiOverlay && placement.id === 'yt-banner' && deviceMode === 'mobile' && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <div className="h-[29.4%] w-[60.4%] border-2 border-pure/80 shadow-[0_0_0_9999px_rgba(20,14,36,0.45)]" />
            </div>
          )}
        </div>

        {showUiOverlay && (
          <div className="relative flex items-end justify-between gap-4 border-t border-hairline bg-pure px-5 py-3.5">
            <div className="flex items-end gap-3">
              <div className="-mt-9 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-pure bg-ink font-mono text-xs font-bold text-alabaster shadow-sm">
                SWB
              </div>
              <div>
                <div className="font-sans text-sm font-extrabold text-ink">SoWeBuild Studio</div>
                <div className="font-mono text-[10px] text-muted">
                  {deviceMode === 'mobile' ? 'Mobile Header Preview' : 'Desktop Header Preview'}
                </div>
              </div>
            </div>
            <span className="rounded-full bg-ink px-3.5 py-1 font-mono text-[10px] font-bold text-alabaster">
              Follow
            </span>
          </div>
        )}
      </div>
    );
  }

  // 5. YOUTUBE THUMBNAIL
  if (placement.kind === 'thumbnail') {
    return (
      <div className="mx-auto w-full max-w-[540px] space-y-4">
        <div className="overflow-hidden rounded-[20px] border border-hairline bg-pure shadow-[var(--shadow-card)]">
          <div className="relative aspect-video w-full">
            <InteractiveMediaSurface
              media={currentMedia}
              crop={crop}
              onCropChange={onCropChange}
              mediaRef={mediaRef}
            />
            <SafeAreaOverlay placement={placement} format={format} visible={showSafeGuides} />
            {showUiOverlay && (
              <span className="pointer-events-none absolute right-2.5 bottom-2.5 z-10 rounded-[6px] bg-ink/90 px-1.5 py-0.5 font-mono text-[11px] font-bold text-alabaster">
                12:48
              </span>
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

  return (
    <div
      className={cn(
        'mx-auto w-full overflow-hidden rounded-[22px] border border-hairline bg-pure shadow-[var(--shadow-card)]',
        deviceMode === 'mobile' ? 'max-w-[360px]' : 'max-w-[460px]'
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

          {isCarousel && mediaList.length > 1 && (
            <>
              <div className="pointer-events-none absolute top-3 right-3 z-20 rounded-full bg-ink/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-alabaster">
                {activeSlide + 1}/{mediaList.length}
              </div>
              {activeSlide > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectSlide(activeSlide - 1)}
                  className="absolute top-1/2 left-2.5 z-20 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/75 font-mono text-xs font-bold text-alabaster"
                >
                  &larr;
                </button>
              )}
              {activeSlide < mediaList.length - 1 && (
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
