'use client';

import * as React from 'react';
import {
  resolveSafeZonesForFormat,
  type FormatPreset,
  type PlacementSpec,
} from '@/tools/social-preview-config';
import { cn } from '@/lib/utils';

interface SafeAreaOverlayProps {
  placement: PlacementSpec;
  format: FormatPreset;
  visible: boolean;
}

const ANCHOR_CLASSES = {
  'top-left': 'top-1.5 left-1.5',
  'top-right': 'top-1.5 right-1.5',
  'bottom-left': 'bottom-1.5 left-1.5',
  'bottom-right': 'bottom-1.5 right-1.5',
  'center-top': 'top-1.5 left-1/2 -translate-x-1/2',
} as const;

export function SafeAreaOverlay({ placement, format, visible }: SafeAreaOverlayProps) {
  const zones = React.useMemo(
    () => resolveSafeZonesForFormat(placement, format),
    [placement, format]
  );

  if (!visible || zones.length === 0) return null;

  const primaryRectZone = zones.find((z) => z.tone === 'safe' && z.shape !== 'circle');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {/* Translucent danger tint strictly outside the active safe box */}
      {primaryRectZone && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d={`M0,0 H100 V100 H0 Z M${primaryRectZone.x * 100},${primaryRectZone.y * 100} V${(primaryRectZone.y + primaryRectZone.h) * 100} H${(primaryRectZone.x + primaryRectZone.w) * 100} V${primaryRectZone.y * 100} Z`}
            fill="rgba(220, 38, 38, 0.20)"
            fillRule="evenodd"
          />
        </svg>
      )}

      {zones.map((zone) => {
        const borderClass =
          zone.tone === 'safe'
            ? 'border-[#10B981]'
            : zone.tone === 'caution'
              ? 'border-[#F59E0B] bg-[#F59E0B]/10'
              : 'border-[#EF4444]';
        const pillTextClass =
          zone.tone === 'safe' ? 'text-[#6EE7B7]' : 'text-[#FDE68A]';
        const anchor = zone.labelAnchor ?? 'top-left';
        const tagText =
          zone.tone === 'safe'
            ? `${zone.shortLabel ?? 'SAFE'} · ${zone.px.w}×${zone.px.h}`
            : zone.shortLabel ?? zone.label;

        return (
          <div
            key={zone.id}
            style={{
              left: `${zone.x * 100}%`,
              top: `${zone.y * 100}%`,
              width: `${zone.w * 100}%`,
              height: `${zone.h * 100}%`,
            }}
            className={cn(
              'absolute border-2 border-dashed',
              borderClass,
              zone.shape === 'circle' ? 'rounded-full' : 'rounded-[4px]'
            )}
          >
            <span
              className={cn(
                'absolute inline-flex whitespace-nowrap rounded-full bg-[#140E24]/90 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.04em] shadow-xs',
                pillTextClass,
                ANCHOR_CLASSES[anchor]
              )}
            >
              {tagText}
            </span>
          </div>
        );
      })}
    </div>
  );
}
