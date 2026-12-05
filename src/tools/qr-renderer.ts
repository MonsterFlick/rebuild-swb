import QRCode from 'qrcode';
import {
  getQrTemplateById,
  QR_BADGE_ICONS,
  type QrBadgeIconId,
  type QrBadgeType,
  type QrEyeShape,
  type QrModuleShape,
  type QrTemplateId,
} from '@/tools/qr-templates';

export type QrEccLevel = 'L' | 'M' | 'Q' | 'H';
export type QrGradientDirection = 'diagonal' | 'horizontal' | 'vertical' | 'reverse-diagonal' | 'radial';

export interface QrRenderOptions {
  payload: string;
  templateId: QrTemplateId;
  cardTitle: string;
  cardSubtitle: string;
  wifiLabel?: string;
  fgColor: string;
  fgColorEnd?: string;
  useGradient: boolean;
  gradientDirection?: QrGradientDirection;
  bgColor: string;
  moduleShape: QrModuleShape;
  eyeShape: QrEyeShape;
  ecc: QrEccLevel;
  quietZone: boolean;
  badgeType: QrBadgeType;
  badgeIconId: QrBadgeIconId;
  badgeEmoji: string;
  badgeImageUrl: string | null;
  showAttribution: boolean;
  scale?: number; // 1 = 520px width, 2 = 1040px, 3 = 1560px
}

const BASE_CARD_W = 520;
const BASE_PLAIN_W = 440;

function isFinderCell(r: number, c: number, n: number): boolean {
  if (r < 7 && c < 7) return true;
  if (r < 7 && c >= n - 7) return true;
  if (r >= n - 7 && c < 7) return true;
  return false;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load badge image'));
    img.src = src;
  });
}

function getLayoutMetrics(opts: QrRenderOptions) {
  const isPlain = opts.templateId === 'plain';
  const width = isPlain ? BASE_PLAIN_W : BASE_CARD_W;
  const hasWifiStrip = opts.templateId === 'wifi-guest' && Boolean(opts.wifiLabel?.trim());

  if (isPlain) {
    const attrH = opts.showAttribution ? 28 : 0;
    const height = BASE_PLAIN_W + attrH;
    return {
      isPlain: true,
      width,
      height,
      qrBoxSize: 380,
      qrX: (width - 380) / 2,
      qrY: (BASE_PLAIN_W - 380) / 2,
      hasWifiStrip: false,
    };
  }

  const headerH =
    opts.templateId === 'google-review'
      ? 148
      : opts.templateId === 'location' || opts.templateId === 'wifi-guest'
        ? 142
        : 126;
  const qrBoxSize = 310;
  const wifiStripH = hasWifiStrip ? 46 : 0;
  const footerH = opts.showAttribution ? 44 : 24;
  const height = headerH + qrBoxSize + 28 + wifiStripH + footerH;

  return {
    isPlain: false,
    width,
    height,
    headerH,
    qrBoxSize,
    qrX: (width - qrBoxSize) / 2,
    qrY: headerH,
    hasWifiStrip,
    wifiStripY: headerH + qrBoxSize + 14,
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawFinderEyeCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  shape: QrEyeShape,
  fill: string | CanvasGradient,
  bg: string
) {
  const outerSize = cell * 7;
  const innerOffset = cell;
  const innerSize = cell * 5;
  const dotOffset = cell * 2;
  const dotSize = cell * 3;

  if (shape === 'leaf') {
    const r = cell * 2.2;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, outerSize, outerSize, [r, 0, r, 0]);
    ctx.fill();

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x + innerOffset, y + innerOffset, innerSize, innerSize, [r * 0.7, 0, r * 0.7, 0]);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x + dotOffset, y + dotOffset, dotSize, dotSize, [r * 0.45, 0, r * 0.45, 0]);
    ctx.fill();
    return;
  }

  const outerR =
    shape === 'circle'
      ? outerSize / 2
      : shape === 'rounded' || shape === 'dot-square'
        ? cell * 1.8
        : 0;
  const innerR =
    shape === 'circle'
      ? innerSize / 2
      : shape === 'rounded' || shape === 'dot-square'
        ? cell * 1.25
        : 0;
  const dotR =
    shape === 'circle' || shape === 'dot-square'
      ? dotSize / 2
      : shape === 'rounded'
        ? cell * 0.9
        : 0;

  ctx.fillStyle = fill;
  drawRoundedRectPath(ctx, x, y, outerSize, outerSize, outerR);
  ctx.fill();

  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, x + innerOffset, y + innerOffset, innerSize, innerSize, innerR);
  ctx.fill();

  ctx.fillStyle = fill;
  drawRoundedRectPath(ctx, x + dotOffset, y + dotOffset, dotSize, dotSize, dotR);
  ctx.fill();
}

export async function renderQrCardToCanvas(
  canvas: HTMLCanvasElement,
  opts: QrRenderOptions
): Promise<void> {
  const effectiveEcc: QrEccLevel = opts.badgeType !== 'none' ? 'H' : opts.ecc;
  const qr = QRCode.create(opts.payload || 'https://sowebuild.in', {
    errorCorrectionLevel: effectiveEcc,
  });
  const n = qr.modules.size;
  const tpl = getQrTemplateById(opts.templateId);
  const metrics = getLayoutMetrics(opts);
  const scale = opts.scale ?? 2;

  canvas.width = Math.round(metrics.width * scale);
  canvas.height = Math.round(metrics.height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);

  const fontSans =
    getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() ||
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  const fontMono =
    getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() ||
    '"JetBrains Mono", ui-monospace, monospace';

  // 1. Card Backdrop & Frame
  if (metrics.isPlain) {
    ctx.fillStyle = opts.bgColor;
    ctx.fillRect(0, 0, metrics.width, metrics.height);
  } else {
    // Outer soft neutral bleed for PNG exports + crisp rounded card
    ctx.fillStyle = opts.templateId === 'dark-studio' ? '#0D0917' : '#F4F1EA';
    ctx.fillRect(0, 0, metrics.width, metrics.height);

    const cardPad = 16;
    const cardW = metrics.width - cardPad * 2;
    const cardH = metrics.height - cardPad * 2;

    ctx.save();
    ctx.shadowColor = 'rgba(20, 14, 36, 0.10)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = tpl.cardBg;
    drawRoundedRectPath(ctx, cardPad, cardPad, cardW, cardH, 28);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = tpl.cardBorder;
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(ctx, cardPad, cardPad, cardW, cardH, 28);
    ctx.stroke();

    // Template-specific header embellishments
    if (opts.templateId === 'google-review') {
      ctx.save();
      drawRoundedRectPath(ctx, cardPad, cardPad, cardW, cardH, 28);
      ctx.clip();
      const segW = cardW / 4;
      const gColors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
      gColors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(cardPad + i * segW, cardPad, segW + 1, 7);
      });
      ctx.restore();

      // 5 Gold Stars
      const starPath = new Path2D(QR_BADGE_ICONS[0].paths[0]);
      const starScale = 0.88;
      const starGap = 24;
      const startX = metrics.width / 2 - (starGap * 4) / 2 - 12 * starScale;
      ctx.fillStyle = '#FBBC05';
      for (let s = 0; s < 5; s++) {
        ctx.save();
        ctx.translate(startX + s * starGap, 38);
        ctx.scale(starScale, starScale);
        ctx.fill(starPath);
        ctx.restore();
      }
    } else if (opts.templateId === 'location' || opts.templateId === 'wifi-guest') {
      const pillW = 112;
      const pillH = 26;
      const pillX = (metrics.width - pillW) / 2;
      const pillY = 34;
      ctx.fillStyle = opts.templateId === 'location' ? '#ECFDF5' : '#F3EEFF';
      drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 13);
      ctx.fill();

      ctx.fillStyle = opts.templateId === 'location' ? '#059669' : '#6D28D9';
      ctx.font = `700 10px ${fontMono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        opts.templateId === 'location' ? 'GOOGLE MAPS' : 'GUEST WI-FI',
        metrics.width / 2,
        pillY + pillH / 2 + 0.5
      );
    } else if (opts.templateId === 'dark-studio') {
      const glow = ctx.createRadialGradient(
        metrics.width / 2,
        60,
        10,
        metrics.width / 2,
        60,
        210
      );
      glow.addColorStop(0, 'rgba(124, 58, 237, 0.25)');
      glow.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cardPad, cardPad, cardW, 180);
    }

    // Card Title & Subtitle
    const titleY =
      opts.templateId === 'google-review' ||
      opts.templateId === 'location' ||
      opts.templateId === 'wifi-guest'
        ? 86
        : 64;
    ctx.fillStyle = tpl.titleColor;
    ctx.font = `800 24px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.cardTitle.trim() || tpl.defaultTitle, metrics.width / 2, titleY, cardW - 48);

    ctx.fillStyle = tpl.subtitleColor;
    ctx.font = `500 13px ${fontSans}`;
    ctx.fillText(
      opts.cardSubtitle.trim() || tpl.defaultSubtitle,
      metrics.width / 2,
      titleY + 28,
      cardW - 56
    );

    // QR Inner Well Frame
    ctx.fillStyle = opts.bgColor;
    drawRoundedRectPath(ctx, metrics.qrX, metrics.qrY, metrics.qrBoxSize, metrics.qrBoxSize, 20);
    ctx.fill();

    ctx.strokeStyle =
      opts.templateId === 'dark-studio' ? 'rgba(167, 139, 250, 0.25)' : 'rgba(20, 14, 36, 0.08)';
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, metrics.qrX, metrics.qrY, metrics.qrBoxSize, metrics.qrBoxSize, 20);
    ctx.stroke();

    // Optional Wi-Fi Credentials Pill Strip
    if (metrics.hasWifiStrip && opts.wifiLabel && metrics.wifiStripY) {
      const stripW = Math.min(cardW - 48, 330);
      const stripH = 34;
      const stripX = (metrics.width - stripW) / 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E6DDF5';
      ctx.lineWidth = 1;
      drawRoundedRectPath(ctx, stripX, metrics.wifiStripY, stripW, stripH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#140E24';
      ctx.font = `600 11px ${fontMono}`;
      ctx.fillText(opts.wifiLabel, metrics.width / 2, metrics.wifiStripY + stripH / 2, stripW - 20);
    }
  }

  // 2. Draw Custom Styled QR Matrix
  const marginModules = opts.quietZone ? 2.5 : 0.75;
  const qrInnerPad = metrics.isPlain ? 20 : 18;
  const drawArea = metrics.qrBoxSize - qrInnerPad * 2;
  const cell = drawArea / (n + marginModules * 2);
  const originX = metrics.qrX + qrInnerPad + marginModules * cell;
  const originY = metrics.qrY + qrInnerPad + marginModules * cell;

  let fillStyle: string | CanvasGradient = opts.fgColor;
  if (opts.useGradient && opts.fgColorEnd) {
    const qrSpan = n * cell;
    const dir = opts.gradientDirection ?? 'diagonal';
    let grad: CanvasGradient;
    if (dir === 'radial') {
      grad = ctx.createRadialGradient(
        originX + qrSpan / 2,
        originY + qrSpan / 2,
        qrSpan * 0.08,
        originX + qrSpan / 2,
        originY + qrSpan / 2,
        qrSpan * 0.68
      );
    } else if (dir === 'horizontal') {
      grad = ctx.createLinearGradient(originX, originY, originX + qrSpan, originY);
    } else if (dir === 'vertical') {
      grad = ctx.createLinearGradient(originX, originY, originX, originY + qrSpan);
    } else if (dir === 'reverse-diagonal') {
      grad = ctx.createLinearGradient(originX + qrSpan, originY, originX, originY + qrSpan);
    } else {
      grad = ctx.createLinearGradient(originX, originY, originX + qrSpan, originY + qrSpan);
    }
    grad.addColorStop(0, opts.fgColor);
    grad.addColorStop(1, opts.fgColorEnd);
    fillStyle = grad;
  }

  // Corner Finder Eyes
  drawFinderEyeCanvas(ctx, originX, originY, cell, opts.eyeShape, fillStyle, opts.bgColor);
  drawFinderEyeCanvas(
    ctx,
    originX + (n - 7) * cell,
    originY,
    cell,
    opts.eyeShape,
    fillStyle,
    opts.bgColor
  );
  drawFinderEyeCanvas(
    ctx,
    originX,
    originY + (n - 7) * cell,
    cell,
    opts.eyeShape,
    fillStyle,
    opts.bgColor
  );

  // Center safe zone exclusion when badge is active
  const hasBadge =
    opts.badgeType === 'icon' ||
    (opts.badgeType === 'emoji' && Boolean(opts.badgeEmoji.trim())) ||
    (opts.badgeType === 'image' && Boolean(opts.badgeImageUrl));
  const badgeRadiusPx = hasBadge ? drawArea * 0.135 : 0;
  const qrCenterX = originX + (n * cell) / 2;
  const qrCenterY = originY + (n * cell) / 2;

  ctx.fillStyle = fillStyle;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isFinderCell(r, c, n)) continue;
      if (!qr.modules.get(r, c)) continue;

      const cx = originX + (c + 0.5) * cell;
      const cy = originY + (r + 0.5) * cell;

      if (hasBadge && Math.hypot(cx - qrCenterX, cy - qrCenterY) < badgeRadiusPx) {
        continue;
      }

      const mx = originX + c * cell;
      const my = originY + r * cell;

      if (opts.moduleShape === 'dots') {
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (opts.moduleShape === 'rounded') {
        drawRoundedRectPath(
          ctx,
          mx + cell * 0.06,
          my + cell * 0.06,
          cell * 0.88,
          cell * 0.88,
          cell * 0.28
        );
        ctx.fill();
      } else if (opts.moduleShape === 'classy') {
        ctx.beginPath();
        ctx.roundRect(mx + cell * 0.04, my + cell * 0.04, cell * 0.92, cell * 0.92, [
          cell * 0.42,
          0,
          cell * 0.42,
          0,
        ]);
        ctx.fill();
      } else if (opts.moduleShape === 'bars') {
        drawRoundedRectPath(
          ctx,
          mx + cell * 0.14,
          my + cell * 0.02,
          cell * 0.72,
          cell * 0.96,
          cell * 0.34
        );
        ctx.fill();
      } else if (opts.moduleShape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(cx, my + cell * 0.06);
        ctx.lineTo(mx + cell * 0.94, cy);
        ctx.lineTo(cx, my + cell * 0.94);
        ctx.lineTo(mx + cell * 0.06, cy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(mx, my, cell + 0.35, cell + 0.35);
      }
    }
  }

  // 3. Center Badge (Icon / Emoji / Image)
  if (hasBadge) {
    const badgeBox = Math.round(drawArea * 0.22);
    const pad = Math.round(badgeBox * 0.15);
    const totalBox = badgeBox + pad * 2;
    const bx = qrCenterX - totalBox / 2;
    const by = qrCenterY - totalBox / 2;
    const bRadius = Math.round(totalBox * 0.26);

    ctx.fillStyle = opts.bgColor;
    drawRoundedRectPath(ctx, bx, by, totalBox, totalBox, bRadius);
    ctx.fill();

    ctx.strokeStyle =
      opts.templateId === 'dark-studio' ? 'rgba(167, 139, 250, 0.25)' : 'rgba(20, 14, 36, 0.08)';
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, bx, by, totalBox, totalBox, bRadius);
    ctx.stroke();

    if (opts.badgeType === 'icon') {
      const iconDef =
        QR_BADGE_ICONS.find((ic) => ic.id === opts.badgeIconId) ?? QR_BADGE_ICONS[0];
      const iconScale = (badgeBox * 0.78) / 24;
      ctx.save();
      ctx.translate(qrCenterX - 12 * iconScale, qrCenterY - 12 * iconScale);
      ctx.scale(iconScale, iconScale);
      ctx.fillStyle =
        opts.badgeIconId === 'star' && opts.templateId === 'google-review'
          ? '#FBBC05'
          : opts.fgColor;
      for (const p of iconDef.paths) {
        const path = new Path2D(p);
        ctx.fill(path, iconDef.fillRule ?? 'nonzero');
      }
      ctx.restore();
    } else if (opts.badgeType === 'emoji') {
      ctx.font = `${Math.round(badgeBox * 0.72)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.badgeEmoji.trim(), qrCenterX, qrCenterY + 2);
    } else if (opts.badgeType === 'image' && opts.badgeImageUrl) {
      try {
        const img = await loadImage(opts.badgeImageUrl);
        ctx.save();
        drawRoundedRectPath(
          ctx,
          bx + pad,
          by + pad,
          badgeBox,
          badgeBox,
          Math.round(bRadius * 0.72)
        );
        ctx.clip();
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, bx + pad, by + pad, badgeBox, badgeBox);
        ctx.restore();
      } catch {
        // Ignore invalid uploaded image gracefully
      }
    }
  }

  // 4. Small Subtle Bottom Attribution: "made with sowebuild.in"
  if (opts.showAttribution) {
    const attrY = metrics.isPlain ? metrics.height - 13 : metrics.height - 29;
    ctx.fillStyle =
      opts.templateId === 'dark-studio'
        ? 'rgba(250, 248, 245, 0.45)'
        : 'rgba(85, 75, 102, 0.58)';
    ctx.font = `500 9.5px ${fontMono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('made with sowebuild.in', metrics.width / 2, attrY);
  }

  ctx.restore();
}

function buildEyeSvg(
  x: number,
  y: number,
  cell: number,
  shape: QrEyeShape,
  fillAttr: string,
  bg: string
): string {
  const outerSize = cell * 7;
  const innerSize = cell * 5;
  const dotSize = cell * 3;
  const outerR =
    shape === 'circle'
      ? outerSize / 2
      : shape === 'rounded' || shape === 'dot-square' || shape === 'leaf'
        ? cell * 1.8
        : 0;
  const innerR =
    shape === 'circle'
      ? innerSize / 2
      : shape === 'rounded' || shape === 'dot-square' || shape === 'leaf'
        ? cell * 1.25
        : 0;
  const dotR =
    shape === 'circle' || shape === 'dot-square'
      ? dotSize / 2
      : shape === 'rounded' || shape === 'leaf'
        ? cell * 0.9
        : 0;

  return [
    `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${outerSize.toFixed(2)}" height="${outerSize.toFixed(2)}" rx="${outerR.toFixed(2)}" fill="${fillAttr}" />`,
    `<rect x="${(x + cell).toFixed(2)}" y="${(y + cell).toFixed(2)}" width="${innerSize.toFixed(2)}" height="${innerSize.toFixed(2)}" rx="${innerR.toFixed(2)}" fill="${bg}" />`,
    `<rect x="${(x + cell * 2).toFixed(2)}" y="${(y + cell * 2).toFixed(2)}" width="${dotSize.toFixed(2)}" height="${dotSize.toFixed(2)}" rx="${dotR.toFixed(2)}" fill="${fillAttr}" />`,
  ].join('');
}

export function renderQrCardToSvg(opts: QrRenderOptions): string {
  const effectiveEcc: QrEccLevel = opts.badgeType !== 'none' ? 'H' : opts.ecc;
  const qr = QRCode.create(opts.payload || 'https://sowebuild.in', {
    errorCorrectionLevel: effectiveEcc,
  });
  const n = qr.modules.size;
  const tpl = getQrTemplateById(opts.templateId);
  const metrics = getLayoutMetrics(opts);

  const marginModules = opts.quietZone ? 2.5 : 0.75;
  const qrInnerPad = metrics.isPlain ? 20 : 18;
  const drawArea = metrics.qrBoxSize - qrInnerPad * 2;
  const cell = drawArea / (n + marginModules * 2);
  const originX = metrics.qrX + qrInnerPad + marginModules * cell;
  const originY = metrics.qrY + qrInnerPad + marginModules * cell;

  const hasGradient = opts.useGradient && Boolean(opts.fgColorEnd);
  const fillAttr = hasGradient ? 'url(#swb-qr-grad)' : opts.fgColor;

  const defs: string[] = [];
  if (hasGradient && opts.fgColorEnd) {
    const dir = opts.gradientDirection ?? 'diagonal';
    if (dir === 'radial') {
      defs.push(
        `<radialGradient id="swb-qr-grad" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${opts.fgColor}" /><stop offset="100%" stop-color="${opts.fgColorEnd}" /></radialGradient>`
      );
    } else {
      const coords =
        dir === 'horizontal'
          ? 'x1="0%" y1="0%" x2="100%" y2="0%"'
          : dir === 'vertical'
            ? 'x1="0%" y1="0%" x2="0%" y2="100%"'
            : dir === 'reverse-diagonal'
              ? 'x1="100%" y1="0%" x2="0%" y2="100%"'
              : 'x1="0%" y1="0%" x2="100%" y2="100%"';
      defs.push(
        `<linearGradient id="swb-qr-grad" ${coords}><stop offset="0%" stop-color="${opts.fgColor}" /><stop offset="100%" stop-color="${opts.fgColorEnd}" /></linearGradient>`
      );
    }
  }

  const parts: string[] = [];

  if (metrics.isPlain) {
    parts.push(
      `<rect width="${metrics.width}" height="${metrics.height}" fill="${opts.bgColor}" />`
    );
  } else {
    const outerBg = opts.templateId === 'dark-studio' ? '#0D0917' : '#F4F1EA';
    const cardPad = 16;
    const cardW = metrics.width - cardPad * 2;
    const cardH = metrics.height - cardPad * 2;

    parts.push(`<rect width="${metrics.width}" height="${metrics.height}" fill="${outerBg}" />`);
    parts.push(
      `<rect x="${cardPad}" y="${cardPad}" width="${cardW}" height="${cardH}" rx="28" fill="${tpl.cardBg}" stroke="${tpl.cardBorder}" stroke-width="1.5" />`
    );

    if (opts.templateId === 'google-review') {
      const segW = cardW / 4;
      const gColors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
      defs.push(
        `<clipPath id="card-clip"><rect x="${cardPad}" y="${cardPad}" width="${cardW}" height="${cardH}" rx="28" /></clipPath>`
      );
      parts.push(`<g clip-path="url(#card-clip)">`);
      gColors.forEach((col, i) => {
        parts.push(
          `<rect x="${(cardPad + i * segW).toFixed(1)}" y="${cardPad}" width="${(segW + 1).toFixed(1)}" height="7" fill="${col}" />`
        );
      });
      parts.push(`</g>`);

      const starScale = 0.88;
      const starGap = 24;
      const startX = metrics.width / 2 - (starGap * 4) / 2 - 12 * starScale;
      for (let s = 0; s < 5; s++) {
        parts.push(
          `<g transform="translate(${(startX + s * starGap).toFixed(1)}, 38) scale(${starScale})"><path d="${QR_BADGE_ICONS[0].paths[0]}" fill="#FBBC05" /></g>`
        );
      }
    } else if (opts.templateId === 'location' || opts.templateId === 'wifi-guest') {
      const pillW = 112;
      const pillX = (metrics.width - pillW) / 2;
      const pillBg = opts.templateId === 'location' ? '#ECFDF5' : '#F3EEFF';
      const pillFg = opts.templateId === 'location' ? '#059669' : '#6D28D9';
      const pillTxt = opts.templateId === 'location' ? 'GOOGLE MAPS' : 'GUEST WI-FI';
      parts.push(
        `<rect x="${pillX}" y="34" width="${pillW}" height="26" rx="13" fill="${pillBg}" />`
      );
      parts.push(
        `<text x="${metrics.width / 2}" y="51" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="${pillFg}">${pillTxt}</text>`
      );
    }

    const titleY =
      opts.templateId === 'google-review' ||
      opts.templateId === 'location' ||
      opts.templateId === 'wifi-guest'
        ? 92
        : 70;
    const title = escapeXml(opts.cardTitle.trim() || tpl.defaultTitle);
    const subtitle = escapeXml(opts.cardSubtitle.trim() || tpl.defaultSubtitle);

    parts.push(
      `<text x="${metrics.width / 2}" y="${titleY}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="800" fill="${tpl.titleColor}">${title}</text>`
    );
    parts.push(
      `<text x="${metrics.width / 2}" y="${titleY + 26}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="${tpl.subtitleColor}">${subtitle}</text>`
    );

    const wellStroke =
      opts.templateId === 'dark-studio' ? 'rgba(167, 139, 250, 0.25)' : 'rgba(20, 14, 36, 0.08)';
    parts.push(
      `<rect x="${metrics.qrX}" y="${metrics.qrY}" width="${metrics.qrBoxSize}" height="${metrics.qrBoxSize}" rx="20" fill="${opts.bgColor}" stroke="${wellStroke}" stroke-width="1" />`
    );

    if (metrics.hasWifiStrip && opts.wifiLabel && metrics.wifiStripY) {
      const stripW = Math.min(cardW - 48, 330);
      const stripX = (metrics.width - stripW) / 2;
      parts.push(
        `<rect x="${stripX}" y="${metrics.wifiStripY}" width="${stripW}" height="34" rx="10" fill="#FFFFFF" stroke="#E6DDF5" stroke-width="1" />`
      );
      parts.push(
        `<text x="${metrics.width / 2}" y="${metrics.wifiStripY + 21}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="#140E24">${escapeXml(opts.wifiLabel)}</text>`
      );
    }
  }

  // Corner Finder Eyes
  parts.push(buildEyeSvg(originX, originY, cell, opts.eyeShape, fillAttr, opts.bgColor));
  parts.push(
    buildEyeSvg(originX + (n - 7) * cell, originY, cell, opts.eyeShape, fillAttr, opts.bgColor)
  );
  parts.push(
    buildEyeSvg(originX, originY + (n - 7) * cell, cell, opts.eyeShape, fillAttr, opts.bgColor)
  );

  // Data Modules
  const hasBadge =
    opts.badgeType === 'icon' ||
    (opts.badgeType === 'emoji' && Boolean(opts.badgeEmoji.trim())) ||
    (opts.badgeType === 'image' && Boolean(opts.badgeImageUrl));
  const badgeRadiusPx = hasBadge ? drawArea * 0.135 : 0;
  const qrCenterX = originX + (n * cell) / 2;
  const qrCenterY = originY + (n * cell) / 2;

  const moduleShapes: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isFinderCell(r, c, n)) continue;
      if (!qr.modules.get(r, c)) continue;

      const cx = originX + (c + 0.5) * cell;
      const cy = originY + (r + 0.5) * cell;
      if (hasBadge && Math.hypot(cx - qrCenterX, cy - qrCenterY) < badgeRadiusPx) continue;

      const mx = originX + c * cell;
      const my = originY + r * cell;

      if (opts.moduleShape === 'dots') {
        moduleShapes.push(
          `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(cell * 0.42).toFixed(2)}" />`
        );
      } else if (opts.moduleShape === 'rounded' || opts.moduleShape === 'classy') {
        moduleShapes.push(
          `<rect x="${(mx + cell * 0.06).toFixed(2)}" y="${(my + cell * 0.06).toFixed(2)}" width="${(cell * 0.88).toFixed(2)}" height="${(cell * 0.88).toFixed(2)}" rx="${(cell * 0.3).toFixed(2)}" />`
        );
      } else if (opts.moduleShape === 'bars') {
        moduleShapes.push(
          `<rect x="${(mx + cell * 0.14).toFixed(2)}" y="${(my + cell * 0.02).toFixed(2)}" width="${(cell * 0.72).toFixed(2)}" height="${(cell * 0.96).toFixed(2)}" rx="${(cell * 0.34).toFixed(2)}" />`
        );
      } else if (opts.moduleShape === 'diamond') {
        moduleShapes.push(
          `<polygon points="${cx.toFixed(2)},${(my + cell * 0.06).toFixed(2)} ${(mx + cell * 0.94).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(my + cell * 0.94).toFixed(2)} ${(mx + cell * 0.06).toFixed(2)},${cy.toFixed(2)}" />`
        );
      } else {
        moduleShapes.push(
          `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${(cell + 0.35).toFixed(2)}" height="${(cell + 0.35).toFixed(2)}" />`
        );
      }
    }
  }
  parts.push(`<g fill="${fillAttr}">${moduleShapes.join('')}</g>`);

  // Center Badge
  if (hasBadge) {
    const badgeBox = Math.round(drawArea * 0.22);
    const pad = Math.round(badgeBox * 0.15);
    const totalBox = badgeBox + pad * 2;
    const bx = qrCenterX - totalBox / 2;
    const by = qrCenterY - totalBox / 2;
    const bRadius = Math.round(totalBox * 0.26);
    const badgeStroke =
      opts.templateId === 'dark-studio' ? 'rgba(167, 139, 250, 0.25)' : 'rgba(20, 14, 36, 0.08)';

    parts.push(
      `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${totalBox}" height="${totalBox}" rx="${bRadius}" fill="${opts.bgColor}" stroke="${badgeStroke}" stroke-width="1" />`
    );

    if (opts.badgeType === 'icon') {
      const iconDef =
        QR_BADGE_ICONS.find((ic) => ic.id === opts.badgeIconId) ?? QR_BADGE_ICONS[0];
      const iconScale = (badgeBox * 0.78) / 24;
      const iconFill =
        opts.badgeIconId === 'star' && opts.templateId === 'google-review'
          ? '#FBBC05'
          : opts.fgColor;
      parts.push(
        `<g transform="translate(${(qrCenterX - 12 * iconScale).toFixed(1)}, ${(qrCenterY - 12 * iconScale).toFixed(1)}) scale(${iconScale.toFixed(3)})" fill="${iconFill}">`
      );
      for (const p of iconDef.paths) {
        parts.push(`<path d="${p}"${iconDef.fillRule ? ` fill-rule="${iconDef.fillRule}"` : ''} />`);
      }
      parts.push(`</g>`);
    } else if (opts.badgeType === 'emoji') {
      parts.push(
        `<text x="${qrCenterX.toFixed(1)}" y="${(qrCenterY + badgeBox * 0.24).toFixed(1)}" text-anchor="middle" font-size="${Math.round(badgeBox * 0.72)}">${escapeXml(opts.badgeEmoji.trim())}</text>`
      );
    } else if (opts.badgeType === 'image' && opts.badgeImageUrl) {
      const imgR = Math.round(bRadius * 0.72);
      defs.push(
        `<clipPath id="badge-img-clip"><rect x="${(bx + pad).toFixed(1)}" y="${(by + pad).toFixed(1)}" width="${badgeBox}" height="${badgeBox}" rx="${imgR}" /></clipPath>`
      );
      parts.push(
        `<image href="${escapeXml(opts.badgeImageUrl)}" x="${(bx + pad).toFixed(1)}" y="${(by + pad).toFixed(1)}" width="${badgeBox}" height="${badgeBox}" preserveAspectRatio="xMidYMid slice" clip-path="url(#badge-img-clip)" />`
      );
    }
  }

  // Small Subtle Bottom Attribution
  if (opts.showAttribution) {
    const attrY = metrics.isPlain ? metrics.height - 9 : metrics.height - 26;
    const attrColor =
      opts.templateId === 'dark-studio'
        ? 'rgba(250, 248, 245, 0.45)'
        : 'rgba(85, 75, 102, 0.58)';
    parts.push(
      `<text x="${metrics.width / 2}" y="${attrY}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9.5" font-weight="500" fill="${attrColor}">made with sowebuild.in</text>`
    );
  }

  const defsBlock = defs.length > 0 ? `<defs>${defs.join('')}</defs>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${metrics.width}" height="${metrics.height}" viewBox="0 0 ${metrics.width} ${metrics.height}">${defsBlock}${parts.join('')}</svg>`;
}
