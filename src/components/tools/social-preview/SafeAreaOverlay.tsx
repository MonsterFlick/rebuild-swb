'use client';

import * as React from 'react';
import type { FormatPreset, PlacementSpec } from '@/tools/social-preview-config';

interface SafeAreaOverlayProps {
  placement: PlacementSpec;
  format: FormatPreset;
  visible: boolean;
}

export function SafeAreaOverlay({ placement, format, visible }: SafeAreaOverlayProps) {
  if (!visible || placement.safeZones.length === 0) return null;

  const primaryRectZone = placement.safeZones.find(
    (z) => z.tone === 'safe' && z.shape !== 'circle'
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {/* Subtle outer danger tint outside the primary rectangular safe zone */}
      {primaryRectZone && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d={`M0,0 H100 V100 H0 Z M${primaryRectZone.x * 100},${primaryRectZone.y * 100} V${(primaryRectZone.y + primaryRectZone.h) * 100} H${(primaryRectZone.x + primaryRectZone.w) * 100} V${primaryRectZone.y * 100} Z`}
            fill="rgba(220, 38, 38, 0.22)"
            fillRule="evenodd"
          />
        </svg>
      )}

      {placement.safeZones.map((zone) => {
        const pxW = Math.round(zone.w * format.width);
        const pxH = Math.round(zone.h * format.height);
        const borderClass =
          zone.tone === 'safe'
            ? 'border-[#10B981]'
            : zone.tone === 'caution'
              ? 'border-[#F59E0B]'
              : 'border-[#EF4444]';
        const pillTextClass =
          zone.tone === 'safe' ? 'text-[#6EE7B7]' : 'text-[#FDE68A]';

        return (
          <div
            key={zone.id}
            style={{
              left: `${zone.x * 100}%`,
              top: `${zone.y * 100}%`,
              width: `${zone.w * 100}%`,
              height: `${zone.h * 100}%`,
            }}
            className={`absolute border-2 border-dashed ${borderClass} ${
              zone.shape === 'circle' ? 'rounded-full' : 'rounded-[4px]'
            }`}
          >
            <span
              className={`absolute top-1.5 left-1.5 inline-flex max-w-[calc(100%-12px)] truncate rounded-full bg-[#140E24]/88 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.04em] ${pillTextClass}`}
            >
              {zone.label} · {pxW}×{pxH}
            </span>
          </div>
        );
      })}
    </div>
  );
}
