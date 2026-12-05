import {
  resolveSafeZonesForFormat,
  type FormatPreset,
  type PlacementSpec,
} from '@/tools/social-preview-config';

export interface CropTransform {
  zoom: number;
  panX: number; // -100 to 100 (%)
  panY: number; // -100 to 100 (%)
}

function drawSafeZonesToContext(
  ctx: CanvasRenderingContext2D,
  placement: PlacementSpec,
  format: FormatPreset,
  transparentMode: boolean
) {
  const { width, height } = format;
  const fontScale = Math.max(0.85, Math.min(2.2, width / 900));
  const zones = resolveSafeZonesForFormat(placement, format);

  for (const zone of zones) {
    const zx = zone.px.x;
    const zy = zone.px.y;
    const zw = zone.px.w;
    const zh = zone.px.h;

    if (zone.tone === 'safe' && zone.shape !== 'circle') {
      ctx.save();
      ctx.fillStyle = transparentMode
        ? 'rgba(220, 38, 38, 0.14)'
        : 'rgba(220, 38, 38, 0.20)';
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(zx + zw, zy, -zw, zh); // counterclockwise cutout
      ctx.fill('evenodd');
      ctx.restore();
    }

    if (zone.tone === 'caution') {
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
      ctx.fillRect(zx, zy, zw, zh);
      ctx.restore();
    }

    ctx.save();
    ctx.lineWidth = Math.max(2, Math.round(3 * fontScale));
    ctx.setLineDash([Math.round(12 * fontScale), Math.round(8 * fontScale)]);
    ctx.strokeStyle =
      zone.tone === 'safe'
        ? '#10B981'
        : zone.tone === 'caution'
          ? '#F59E0B'
          : '#EF4444';

    if (zone.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(zx + zw / 2, zy + zh / 2, Math.min(zw, zh) / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(zx, zy, zw, zh);
    }
    ctx.restore();

    const labelText =
      zone.tone === 'safe'
        ? `${zone.label} (${zw} × ${zh}px)`
        : `${zone.shortLabel ?? zone.label}`;
    const padX = Math.round(12 * fontScale);
    const pillH = Math.round(28 * fontScale);
    ctx.font = `700 ${Math.round(12 * fontScale)}px ui-monospace, SFMono-Regular, monospace`;
    const textW = ctx.measureText(labelText).width;
    const pillW = Math.min(width - 24, textW + padX * 2);

    let pillX = zx + 12;
    let pillY = zy + 12;
    if (zone.labelAnchor === 'top-right') {
      pillX = zx + zw - pillW - 12;
    } else if (zone.labelAnchor === 'bottom-right') {
      pillX = zx + zw - pillW - 12;
      pillY = zy + zh - pillH - 12;
    } else if (zone.labelAnchor === 'bottom-left') {
      pillY = zy + zh - pillH - 12;
    } else if (zone.labelAnchor === 'center-top') {
      pillX = zx + (zw - pillW) / 2;
    }
    pillX = Math.max(10, Math.min(width - pillW - 10, pillX));
    pillY = Math.max(10, Math.min(height - pillH - 10, pillY));

    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 36, 0.90)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.fillStyle = zone.tone === 'safe' ? '#6EE7B7' : '#FDE68A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, pillX + padX, pillY + pillH / 2 + 1, pillW - padX * 2);
    ctx.restore();
  }

  // Outer frame border + compact bottom sowebuild.in footer
  ctx.save();
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.55)';
  ctx.lineWidth = Math.max(2, Math.round(2 * fontScale));
  ctx.strokeRect(1, 1, width - 2, height - 2);

  const footerText = `${placement.name.toUpperCase()} · ${width}×${height}PX · MADE WITH SOWEBUILD.IN`;
  const fSize = Math.round(11 * fontScale);
  ctx.font = `700 ${fSize}px ui-monospace, SFMono-Regular, monospace`;
  const fW = Math.min(width - 24, ctx.measureText(footerText).width + Math.round(24 * fontScale));
  const fH = Math.round(26 * fontScale);
  const fX = (width - fW) / 2;
  const fY = height - fH - Math.round(12 * fontScale);

  ctx.fillStyle = 'rgba(20, 14, 36, 0.88)';
  ctx.beginPath();
  ctx.roundRect(fX, fY, fW, fH, fH / 2);
  ctx.fill();

  ctx.fillStyle = '#FAF8F5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerText, width / 2, fY + fH / 2 + 1, fW - 16);
  ctx.restore();
}

function triggerCanvasPngDownload(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

export function exportTransparentSafeGuidePng(
  placement: PlacementSpec,
  format: FormatPreset
) {
  const canvas = document.createElement('canvas');
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, format.width, format.height);
  drawSafeZonesToContext(ctx, placement, format, true);
  triggerCanvasPngDownload(
    canvas,
    `sowebuild-${placement.id}-${format.width}x${format.height}-safe-guide.png`
  );
}

export function exportCroppedCreativePng(options: {
  sourceElement: HTMLImageElement | HTMLVideoElement | null;
  placement: PlacementSpec;
  format: FormatPreset;
  crop: CropTransform;
  includeGuides: boolean;
}) {
  const { sourceElement, placement, format, crop, includeGuides } = options;
  const canvas = document.createElement('canvas');
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#140E24';
  ctx.fillRect(0, 0, format.width, format.height);

  if (sourceElement) {
    const srcW =
      sourceElement instanceof HTMLVideoElement
        ? sourceElement.videoWidth
        : sourceElement.naturalWidth;
    const srcH =
      sourceElement instanceof HTMLVideoElement
        ? sourceElement.videoHeight
        : sourceElement.naturalHeight;

    if (srcW > 0 && srcH > 0) {
      const coverScale = Math.max(format.width / srcW, format.height / srcH) * crop.zoom;
      const drawW = srcW * coverScale;
      const drawH = srcH * coverScale;
      const posX = (50 - crop.panX * 0.5) / 100;
      const posY = (50 - crop.panY * 0.5) / 100;
      const x = (format.width - drawW) * posX;
      const y = (format.height - drawH) * posY;
      ctx.drawImage(sourceElement, x, y, drawW, drawH);
    }
  }

  if (includeGuides) {
    drawSafeZonesToContext(ctx, placement, format, false);
  }

  triggerCanvasPngDownload(
    canvas,
    `sowebuild-${placement.id}-${format.width}x${format.height}${includeGuides ? '-preview' : ''}.png`
  );
}
