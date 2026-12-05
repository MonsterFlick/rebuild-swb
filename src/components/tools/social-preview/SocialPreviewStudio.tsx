'use client';

import * as React from 'react';
import { StudioButton } from '@/components/studio/StudioButton';
import {
  DownloadIcon,
  MonitorIcon,
  SmartphoneIcon,
  TrashIcon,
  UploadIcon,
} from '@/components/icons';
import {
  getPlacementById,
  getPlacementsForPlatform,
  PLATFORM_SPECS,
  resolveSafeZonesForFormat,
  type PlacementSpec,
  type SocialPlatformId,
} from '@/tools/social-preview-config';
import {
  exportCroppedCreativePng,
  exportTransparentSafeGuidePng,
  type CropTransform,
} from '@/tools/social-preview-export';
import {
  PlatformPreviewStage,
  type MediaAssetItem,
} from '@/components/tools/social-preview/PlatformMockups';
import { cn } from '@/lib/utils';

const DEFAULT_CROP: CropTransform = { zoom: 1, panX: 0, panY: 0 };

export function SocialPreviewStudio() {
  const [platform, setPlatform] = React.useState<SocialPlatformId>('instagram');
  const [placementId, setPlacementId] = React.useState<string>('ig-reel');
  const [formatId, setFormatId] = React.useState<string>('9x16');

  const [mediaList, setMediaList] = React.useState<MediaAssetItem[]>([]);
  const [activeSlide, setActiveSlide] = React.useState(0);
  const [crop, setCrop] = React.useState<CropTransform>(DEFAULT_CROP);

  const [showSafeGuides, setShowSafeGuides] = React.useState(true);
  const [showUiOverlay, setShowUiOverlay] = React.useState(true);
  const [deviceMode, setDeviceMode] = React.useState<'desktop' | 'mobile'>('mobile');

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const mediaElementRef = React.useRef<HTMLImageElement | HTMLVideoElement | null>(null);

  const platformPlacements = React.useMemo(
    () => getPlacementsForPlatform(platform),
    [platform]
  );

  const activePlacement: PlacementSpec = React.useMemo(() => {
    const found = getPlacementById(placementId);
    if (found && found.platform === platform) return found;
    return platformPlacements[0];
  }, [placementId, platform, platformPlacements]);

  const activeFormat = React.useMemo(() => {
    return (
      activePlacement.formats.find((f) => f.id === formatId) ??
      activePlacement.formats[0]
    );
  }, [activePlacement, formatId]);

  const activePlatformSpec = React.useMemo(
    () => PLATFORM_SPECS.find((p) => p.id === platform) ?? PLATFORM_SPECS[0],
    [platform]
  );

  const activeResolvedZones = React.useMemo(
    () => resolveSafeZonesForFormat(activePlacement, activeFormat),
    [activePlacement, activeFormat]
  );
  const activePrimaryZone = activeResolvedZones[0];

  const handlePlatformChange = (nextPlatform: SocialPlatformId) => {
    setPlatform(nextPlatform);
    const list = getPlacementsForPlatform(nextPlatform);
    if (list[0]) {
      setPlacementId(list[0].id);
      setFormatId(list[0].formats[0].id);
      setDeviceMode(list[0].supportsDesktopMobile ? 'desktop' : 'mobile');
    }
    setCrop(DEFAULT_CROP);
  };

  const handlePlacementChange = (nextPlacement: PlacementSpec) => {
    setPlacementId(nextPlacement.id);
    setFormatId(nextPlacement.formats[0].id);
    setCrop(DEFAULT_CROP);
    setActiveSlide(0);
  };

  const handleFilesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const nextItems: MediaAssetItem[] = Array.from(files).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/'),
      name: file.name,
    }));

    if (activePlacement.supportsMultiUpload) {
      setMediaList((prev) => [...prev, ...nextItems]);
    } else {
      setMediaList((prev) => {
        prev.forEach((m) => URL.revokeObjectURL(m.url));
        return [nextItems[0]];
      });
      setActiveSlide(0);
    }

    e.target.value = '';
  };

  const handleClearMedia = () => {
    mediaList.forEach((m) => URL.revokeObjectURL(m.url));
    setMediaList([]);
    setActiveSlide(0);
    setCrop(DEFAULT_CROP);
  };

  const handleReorderGrid = (from: number, to: number) => {
    setMediaList((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      if (!moved) return prev;
      copy.splice(to, 0, moved);
      return copy;
    });
    setActiveSlide(to);
  };

  return (
    <div className="space-y-6">
      {/* Top 7-Platform & Placement Selector Bar */}
      <div className="rounded-[22px] border border-hairline bg-pure p-4 shadow-[var(--shadow-subtle)] sm:p-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-4">
          {PLATFORM_SPECS.map((plat) => {
            const active = plat.id === platform;
            return (
              <button
                key={plat.id}
                type="button"
                onClick={() => handlePlatformChange(plat.id)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-sans text-xs font-bold transition-colors',
                  active
                    ? 'border-ink bg-ink text-alabaster shadow-xs'
                    : 'border-hairline bg-alabaster text-charcoal hover:border-brand/45 hover:text-ink'
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: plat.accentHex }}
                />
                {plat.name}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {platformPlacements.map((pl) => {
              const active = pl.id === activePlacement.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => handlePlacementChange(pl)}
                  className={cn(
                    'cursor-pointer rounded-[11px] border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors',
                    active
                      ? 'border-brand bg-lilac text-brand-deep'
                      : 'border-hairline bg-pure text-charcoal hover:border-brand/40 hover:text-ink'
                  )}
                >
                  {pl.shortName}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] font-semibold text-muted">
            {activePlatformSpec.tagline}
          </span>
        </div>
      </div>

      {/* Main 2-Column Studio */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Studio Controls */}
        <div className="space-y-5 rounded-[22px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] sm:p-6 lg:col-span-5">
          <div className="border-b border-hairline pb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                {activePlatformSpec.name} · {activePlacement.name}
              </span>
              <span className="rounded-full bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep">
                {activeFormat.width}×{activeFormat.height}
              </span>
            </div>
            <p className="mt-1 text-xs text-charcoal">{activePlacement.description}</p>
          </div>

          {/* 1. Upload Media */}
          <div className="rounded-[16px] border border-hairline bg-alabaster p-4">
            <input
              ref={fileInputRef}
              type="file"
              accept={activePlacement.supportsVideo ? 'image/*,video/*' : 'image/*'}
              multiple={Boolean(activePlacement.supportsMultiUpload)}
              onChange={handleFilesUpload}
              className="hidden"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold text-ink uppercase">
                  {activePlacement.supportsMultiUpload
                    ? 'Upload Slides / Grid Media'
                    : 'Upload Image or Video'}
                </div>
                <p className="text-[11px] text-muted">
                  {mediaList.length > 0
                    ? `${mediaList.length} file${mediaList.length > 1 ? 's' : ''} loaded locally`
                    : 'Runs 100% in your browser — zero uploads.'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 font-mono text-[11px] font-bold text-alabaster transition-colors hover:bg-brand-deep"
                >
                  <UploadIcon size={14} />
                  {mediaList.length > 0 && !activePlacement.supportsMultiUpload
                    ? 'Replace'
                    : 'Choose File'}
                </button>
                {mediaList.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear uploaded media"
                    onClick={handleClearMedia}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-hairline bg-pure text-muted hover:text-[var(--swb-danger)]"
                  >
                    <TrashIcon size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2. Format / Aspect Ratio Presets */}
          {activePlacement.formats.length > 1 && (
            <div>
              <span className="mb-2 block font-mono text-[11px] font-bold text-charcoal uppercase">
                Aspect Ratio &amp; Dimensions
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activePlacement.formats.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setFormatId(fmt.id)}
                    className={cn(
                      'cursor-pointer rounded-[10px] border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors',
                      activeFormat.id === fmt.id
                        ? 'border-ink bg-ink text-alabaster'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-brand/45'
                    )}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. Crop, Scale & Pan */}
          <div className="space-y-3 rounded-[16px] border border-hairline bg-alabaster p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-charcoal uppercase">
                Crop, Zoom &amp; Position
              </span>
              <button
                type="button"
                onClick={() => setCrop(DEFAULT_CROP)}
                className="cursor-pointer font-mono text-[10px] font-bold text-brand-deep uppercase hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 text-xs font-semibold text-ink">
                <span className="w-16 font-mono text-[11px] text-charcoal">
                  Zoom {crop.zoom.toFixed(1)}x
                </span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={crop.zoom}
                  onChange={(e) => setCrop((c) => ({ ...c, zoom: Number(e.target.value) }))}
                  className="flex-1 accent-brand"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs font-semibold text-ink">
                <span className="w-16 font-mono text-[11px] text-charcoal">
                  Pan X {crop.panX}%
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={crop.panX}
                  onChange={(e) => setCrop((c) => ({ ...c, panX: Number(e.target.value) }))}
                  className="flex-1 accent-brand"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs font-semibold text-ink">
                <span className="w-16 font-mono text-[11px] text-charcoal">
                  Pan Y {crop.panY}%
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={crop.panY}
                  onChange={(e) => setCrop((c) => ({ ...c, panY: Number(e.target.value) }))}
                  className="flex-1 accent-brand"
                />
              </label>
            </div>
          </div>

          {/* 4. Overlays & Device Toggles */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3 py-2">
                <span className="text-xs font-semibold text-ink">Safe-Area Guides</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showSafeGuides}
                  onClick={() => setShowSafeGuides((v) => !v)}
                  className={cn(
                    'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
                    showSafeGuides ? 'bg-brand-deep' : 'bg-hairline'
                  )}
                >
                  <span
                    className={cn(
                      'block h-5 w-5 rounded-full bg-pure transition-transform',
                      showSafeGuides ? 'translate-x-5.5' : 'translate-x-0.5'
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3 py-2">
                <span className="text-xs font-semibold text-ink">Platform UI</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showUiOverlay}
                  onClick={() => setShowUiOverlay((v) => !v)}
                  className={cn(
                    'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
                    showUiOverlay ? 'bg-brand-deep' : 'bg-hairline'
                  )}
                >
                  <span
                    className={cn(
                      'block h-5 w-5 rounded-full bg-pure transition-transform',
                      showUiOverlay ? 'translate-x-5.5' : 'translate-x-0.5'
                    )}
                  />
                </button>
              </div>
            </div>

            {activePlacement.supportsDesktopMobile && (
              <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-alabaster px-3 py-2">
                <span className="font-mono text-[11px] font-bold text-charcoal uppercase">
                  Viewport Variant
                </span>
                <div className="inline-flex rounded-full border border-hairline bg-pure p-0.5">
                  <button
                    type="button"
                    onClick={() => setDeviceMode('desktop')}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold transition-colors',
                      deviceMode === 'desktop'
                        ? 'bg-ink text-alabaster'
                        : 'text-charcoal hover:text-ink'
                    )}
                  >
                    <MonitorIcon size={14} />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceMode('mobile')}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold transition-colors',
                      deviceMode === 'mobile'
                        ? 'bg-ink text-alabaster'
                        : 'text-charcoal hover:text-ink'
                    )}
                  >
                    <SmartphoneIcon size={14} />
                    Mobile
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. Export Creative & Transparent Safe-Zone PNG */}
          <div className="space-y-2 border-t border-hairline pt-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <StudioButton
                type="button"
                variant="ink"
                size="sm"
                onClick={() =>
                  exportCroppedCreativePng({
                    sourceElement: mediaElementRef.current,
                    placement: activePlacement,
                    format: activeFormat,
                    crop,
                    includeGuides: false,
                  })
                }
              >
                <DownloadIcon size={14} />
                Export Cropped PNG
              </StudioButton>

              <StudioButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  exportCroppedCreativePng({
                    sourceElement: mediaElementRef.current,
                    placement: activePlacement,
                    format: activeFormat,
                    crop,
                    includeGuides: true,
                  })
                }
              >
                <DownloadIcon size={14} />
                Preview + Guides PNG
              </StudioButton>
            </div>

            <StudioButton
              type="button"
              variant="violet"
              size="sm"
              className="w-full"
              onClick={() => exportTransparentSafeGuidePng(activePlacement, activeFormat)}
            >
              <DownloadIcon size={14} />
              Download Transparent Safe-Area Guide ({activeFormat.width}×{activeFormat.height} PNG)
            </StudioButton>
          </div>
        </div>

        {/* Right Live Interactive Preview Stage */}
        <div className="lg:col-span-7 lg:sticky lg:top-20">
          <div className="rounded-[22px] border border-hairline bg-paper/75 p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold text-ink">
              <span>
                LIVE PREVIEW · {activeFormat.width} × {activeFormat.height} PX ({activeFormat.ratioLabel})
                {activePrimaryZone ? (
                  <span className="text-[var(--swb-mint)]">
                    {' '}
                    · SAFE {activePrimaryZone.px.w}×{activePrimaryZone.px.h} PX
                  </span>
                ) : null}
              </span>
              <span className="text-muted">DRAG MEDIA TO REPOSITION</span>
            </div>

            {showSafeGuides && (
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[12px] border border-hairline bg-pure px-3 py-2 font-mono text-[10px] font-semibold text-charcoal">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Green = Safe Content Zone
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Red = Trimmed / UI Covered
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Amber = Interactive UI Zone
                </span>
              </div>
            )}

            <PlatformPreviewStage
              placement={activePlacement}
              format={activeFormat}
              mediaList={mediaList}
              activeSlide={activeSlide}
              onSelectSlide={setActiveSlide}
              onReorderGrid={handleReorderGrid}
              crop={crop}
              onCropChange={setCrop}
              showSafeGuides={showSafeGuides}
              showUiOverlay={showUiOverlay}
              deviceMode={deviceMode}
              mediaRef={mediaElementRef}
            />

            {(activePrimaryZone?.marginNote || activePlacement.safeNotes.length > 0) && (
              <div className="mt-5 rounded-[14px] border border-hairline bg-pure px-4 py-3 text-xs leading-relaxed text-charcoal">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-mono text-[10px] font-bold text-brand-deep uppercase">
                    Safe-Area Rule · {activeFormat.label}
                  </strong>
                  {activePrimaryZone && (
                    <span className="font-mono text-[10px] font-bold text-[var(--swb-mint)]">
                      T {activePrimaryZone.px.top}px · R {activePrimaryZone.px.right}px · B{' '}
                      {activePrimaryZone.px.bottom}px · L {activePrimaryZone.px.left}px
                    </span>
                  )}
                </div>
                <p className="mt-1">
                  {activePrimaryZone?.marginNote ?? activePlacement.safeNotes[0]}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Platform Safe-Area Guide & Transparent Template Table */}
      <div className="rounded-[22px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              DESIGNER SAFE-AREA REFERENCE · {activePlatformSpec.name.toUpperCase()}
            </span>
            <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
              Safe-Zone Dimensions &amp; Transparent Overlay Downloads
            </h2>
            <p className="mt-0.5 text-xs text-charcoal">
              Exact pixel breakdown for {activePlatformSpec.name}. Switching the active format above
              updates its row live; download any transparent PNG guide for Figma, Canva, or CapCut.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline font-mono text-[10px] font-bold text-muted uppercase">
                <th className="py-3 pr-4">Placement</th>
                <th className="py-3 pr-4">Canvas Size</th>
                <th className="py-3 pr-4">Safe Zone</th>
                <th className="py-3 pr-4">Margins (T / R / B / L)</th>
                <th className="py-3 pr-4">Margin / UI Rule</th>
                <th className="py-3 text-right">Transparent PNG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-light">
              {platformPlacements.map((pl) => {
                const isActive = pl.id === activePlacement.id;
                const fmt = isActive ? activeFormat : pl.formats[0];
                const resolved = resolveSafeZonesForFormat(pl, fmt);
                const primaryZone = resolved[0];
                const safeW = primaryZone ? primaryZone.px.w : fmt.width;
                const safeH = primaryZone ? primaryZone.px.h : fmt.height;
                return (
                  <tr
                    key={pl.id}
                    className={cn(
                      'hover:bg-alabaster/70',
                      isActive && 'bg-lilac/35'
                    )}
                  >
                    <td className="py-3.5 pr-4 font-sans font-bold text-ink">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{pl.name}</span>
                        {isActive && (
                          <span className="rounded-full bg-brand-deep px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.06em] text-pure uppercase">
                            Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-charcoal">
                      {fmt.width} × {fmt.height} ({fmt.ratioLabel})
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-[var(--swb-mint)]">
                      {safeW} × {safeH}px
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-[11px] whitespace-nowrap text-charcoal">
                      {primaryZone
                        ? `${primaryZone.px.top} / ${primaryZone.px.right} / ${primaryZone.px.bottom} / ${primaryZone.px.left}`
                        : '0 / 0 / 0 / 0'}
                    </td>
                    <td className="max-w-xs py-3.5 pr-4 text-charcoal">
                      {primaryZone?.marginNote ?? pl.safeNotes[0]}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => exportTransparentSafeGuidePng(pl, fmt)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-lilac px-3 py-1.5 font-mono text-[10px] font-bold text-brand-deep transition-colors hover:bg-lilac-hover"
                      >
                        <DownloadIcon size={14} />
                        Guide PNG
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
