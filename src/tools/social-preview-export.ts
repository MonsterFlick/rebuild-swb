import type { FormatPreset, PlacementSpec } from '@/tools/social-preview-config';

export interface CropTransform {
  zoom: number;
  panX: number; // -100 to 100 (%)
  panY: number; // -100 to 100 (%)
}

function drawSafeZonesToContext(
  ctx: CanvasRenderingContext2D,
  placement: PlacementSpec,
  width: number,
  height: number,
  transparentMode: boolean
) {
  const fontScale = Math.max(1, Math.min(2.2, width / 900));

  for (const zone of placement.safeZones) {
    const zx = zone.x * width;
    const zy = zone.y * height;
    const zw = zone.w * width;
    const zh = zone.h * height;

    // Translucent danger mask outside the primary safe zone
    if (zone.tone === 'safe' && zone.shape !== 'circle') {
      ctx.save();
      ctx.fillStyle = transparentMode
        ? 'rgba(220, 38, 38, 0.14)'
        : 'rgba(220, 38, 38, 0.18)';
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(zx + zw, zy, -zw, zh); // counterclockwise cutout
      ctx.fill('evenodd');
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

    // Crisp Label Pill
    const safePxW = Math.round(zw);
    const safePxH = Math.round(zh);
    const labelText = `${zone.label} (${safePxW} × ${safePxH}px)`;
    const padX = Math.round(14 * fontScale);
    const pillH = Math.round(30 * fontScale);
    ctx.font = `700 ${Math.round(13 * fontScale)}px ui-monospace, SFMono-Regular, monospace`;
    const textW = ctx.measureText(labelText).width;
    const pillW = Math.min(width - 24, textW + padX * 2);
    const pillX = Math.max(12, Math.min(width - pillW - 12, zx + 12));
    const pillY = Math.max(12, zy + 12);

    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 36, 0.88)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.fillStyle = zone.tone === 'safe' ? '#6EE7B7' : '#FDE68A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, pillX + padX, pillY + pillH / 2 + 1, pillW - padX * 2);
    ctx.restore();
  }

  // Outer canvas border + bottom metadata & sowebuild.in watermark
  ctx.save();
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.55)';
  ctx.lineWidth = Math.max(2, Math.round(2 * fontScale));
  ctx.strokeRect(1, 1, width - 2, height - 2);

  const footerText = `${placement.name.toUpperCase()} · ${width}×${height}PX · MADE WITH SOWEBUILD.IN`;
  const fSize = Math.round(12 * fontScale);
  ctx.font = `700 ${fSize}px ui-monospace, SFMono-Regular, monospace`;
  const fW = ctx.measureText(footerText).width + Math.round(28 * fontScale);
  const fH = Math.round(28 * fontScale);
  const fX = (width - fW) / 2;
  const fY = height - fH - Math.round(14 * fontScale);

  ctx.fillStyle = 'rgba(20, 14, 36, 0.86)';
  ctx.beginPath();
  ctx.roundRect(fX, fY, fW, fH, fH / 2);
  ctx.fill();

  ctx.fillStyle = '#FAF8F5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerText, width / 2, fY + fH / 2 + 1);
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

  // Transparent background (alpha = 0)
  ctx.clearRect(0, 0, format.width, format.height);
  drawSafeZonesToContext(ctx, placement, format.width, format.height, true);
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
    drawSafeZonesToContext(ctx, placement, format.width, format.height, false);
  }

  triggerCanvasPngDownload(
    canvas,
    `sowebuild-${placement.id}-${format.width}x${format.height}${includeGuides ? '-preview' : ''}.png`
  );
}
