import { jsPDF } from 'jspdf';
import {
  AlbumFontStyle,
  AlbumPhoto,
  AlbumSettings,
  AlbumTheme,
} from '../types/album';

interface ExportProgressCallback {
  (current: number, total: number): void;
}

const A4_DIMENSIONS = {
  landscape: { widthMm: 297, heightMm: 210, pxW: 2100, pxH: 1485 },
  portrait: { widthMm: 210, heightMm: 297, pxW: 1485, pxH: 2100 },
} as const;

const CANVAS_THEME_COLORS: Record<
  AlbumTheme,
  {
    bg: string;
    matBg: string;
    matBorder: string;
    primaryText: string;
    secondaryText: string;
    mutedText: string;
    placeholderText: string;
    divider: string;
  }
> = {
  white: {
    bg: '#FFFFFF',
    matBg: '#FAFAFA',
    matBorder: '#E4E4E7',
    primaryText: '#18181B',
    secondaryText: '#3F3F46',
    mutedText: '#71717A',
    placeholderText: '#A1A1AA',
    divider: '#E4E4E7',
  },
  beige: {
    bg: '#F6F1E7',
    matBg: '#EFE8DA',
    matBorder: '#DDD2BE',
    primaryText: '#2C241B',
    secondaryText: '#544739',
    mutedText: '#7C6E5D',
    placeholderText: '#B9AC99',
    divider: '#DDD2BE',
  },
  navy: {
    bg: '#152238',
    matBg: '#1C2C47',
    matBorder: '#2F4568',
    primaryText: '#F8FAFC',
    secondaryText: '#CBD5E1',
    mutedText: '#94A3B8',
    placeholderText: '#64748B',
    divider: '#2E4466',
  },
};

function sanitizeFileName(name: string): string {
  const cleaned = name.trim().replace(/[\\/:*?"<>|]+/g, '_');
  return cleaned || '포토앨범';
}

function getFontFamilyStack(fontStyle: AlbumFontStyle): string {
  switch (fontStyle) {
    case 'gothic':
      return '"Plus Jakarta Sans", "Noto Sans KR", sans-serif';
    case 'handwriting':
      return '"Caveat", "Nanum Pen Script", cursive';
    case 'myeongjo':
    default:
      return '"Cormorant Garamond", "Noto Serif KR", serif';
  }
}

function makeCanvasFont(
  fontStyle: AlbumFontStyle,
  weight: 400 | 500 | 600 | 700,
  px: number
): string {
  const family = getFontFamilyStack(fontStyle);
  if (fontStyle === 'handwriting') {
    const scaledPx = Math.round(px * 1.24);
    return `400 ${scaledPx}px ${family}`;
  }
  return `${weight} ${px}px ${family}`;
}

async function ensureAlbumFontsLoaded(
  settings: AlbumSettings,
  photos: AlbumPhoto[]
): Promise<void> {
  if (!document.fonts) return;
  await document.fonts.ready;

  const sampleText = [
    settings.albumTitle,
    settings.coverSubtitle,
    settings.coverAuthor,
    settings.coverDate,
    settings.closingMessage,
    '나의 포토 앨범 제목 없음 이름 날짜 마무리',
    ...photos.flatMap((p) => [p.title, p.description]),
  ]
    .filter(Boolean)
    .join(' ');

  const loaders: Promise<FontFace[]>[] = [];

  if (settings.fontStyle === 'gothic') {
    loaders.push(
      document.fonts.load('400 32px "Noto Sans KR"', sampleText),
      document.fonts.load('600 44px "Noto Sans KR"', sampleText),
      document.fonts.load('700 64px "Noto Sans KR"', sampleText),
      document.fonts.load('400 32px "Plus Jakarta Sans"', sampleText),
      document.fonts.load('600 44px "Plus Jakarta Sans"', sampleText)
    );
  } else if (settings.fontStyle === 'handwriting') {
    loaders.push(
      document.fonts.load('400 40px "Nanum Pen Script"', sampleText),
      document.fonts.load('400 40px "Caveat"', sampleText)
    );
  } else {
    loaders.push(
      document.fonts.load('400 32px "Noto Serif KR"', sampleText),
      document.fonts.load('600 48px "Noto Serif KR"', sampleText),
      document.fonts.load('600 64px "Cormorant Garamond"', sampleText)
    );
  }

  await Promise.allSettled(loaders);
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const paragraphs = trimmed.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    let currentLine = '';
    const chars = Array.from(paragraph);

    for (let i = 0; i < chars.length; i++) {
      const testLine = currentLine + chars[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine.length > 0) {
        const lastSpace = currentLine.lastIndexOf(' ');
        if (lastSpace > currentLine.length * 0.55 && chars[i] !== ' ') {
          lines.push(currentLine.slice(0, lastSpace));
          currentLine = currentLine.slice(lastSpace + 1) + chars[i];
        } else {
          lines.push(currentLine);
          currentLine = chars[i] === ' ' ? '' : chars[i];
        }
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  fallbackLabel: string,
  theme: AlbumTheme
) {
  const palette = CANVAS_THEME_COLORS[theme];
  ctx.fillStyle = palette.matBg;
  ctx.fillRect(boxX, boxY, boxW, boxH);

  ctx.strokeStyle = palette.matBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) {
    ctx.fillStyle = palette.mutedText;
    ctx.font = '500 22px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `이미지를 불러올 수 없습니다 (${fallbackLabel})`,
      boxX + boxW / 2,
      boxY + boxH / 2
    );
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    return;
  }

  const innerPad = 20;
  const availW = boxW - innerPad * 2;
  const availH = boxH - innerPad * 2;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = availW / availH;

  let drawW = availW;
  let drawH = availH;
  if (imgRatio > boxRatio) {
    drawH = availW / imgRatio;
  } else {
    drawW = availH * imgRatio;
  }

  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + (boxH - drawH) / 2;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

async function renderCoverCanvas(
  settings: AlbumSettings,
  photos: AlbumPhoto[]
): Promise<HTMLCanvasElement> {
  const dim = A4_DIMENSIONS[settings.orientation];
  const canvas = document.createElement('canvas');
  canvas.width = dim.pxW;
  canvas.height = dim.pxH;
  const ctx = canvas.getContext('2d')!;

  const palette = CANVAS_THEME_COLORS[settings.theme];
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, dim.pxW, dim.pxH);

  const margin = 110;
  const heroImg = photos[0] ? await loadImageElement(photos[0].src) : null;
  const titleText = settings.albumTitle.trim() || '나의 포토 앨범';
  const subtitleText = settings.coverSubtitle.trim();
  const authorText = settings.coverAuthor.trim();
  const dateText = settings.coverDate.trim();
  const fs = settings.fontStyle;

  if (settings.orientation === 'landscape') {
    const colGap = 72;
    const leftW = (dim.pxW - margin * 2 - colGap) * 0.48;
    const rightX = margin + leftW + colGap;
    const rightW = dim.pxW - margin - rightX;
    const contentH = dim.pxH - margin * 2;

    drawContainedImage(
      ctx,
      heroImg,
      rightX,
      margin,
      rightW,
      contentH,
      photos[0]?.fileName ?? '',
      settings.theme
    );

    ctx.fillStyle = palette.mutedText;
    ctx.font = '500 22px "IBM Plex Mono", "Noto Sans KR", monospace';
    ctx.fillText('PHOTO ALBUM', margin, margin + 44);

    // Large Title
    ctx.fillStyle = palette.primaryText;
    ctx.font = makeCanvasFont(fs, 600, 74);
    const titleLines = wrapTextLines(ctx, titleText, leftW);
    let ty = margin + 150;
    const titleStep = fs === 'handwriting' ? 104 : 96;
    for (const line of titleLines.slice(0, 3)) {
      ctx.fillText(line, margin, ty);
      ty += titleStep;
    }

    // Subtitle
    if (subtitleText) {
      ty += 12;
      ctx.fillStyle = palette.secondaryText;
      ctx.font = makeCanvasFont(fs, 500, 34);
      const subLines = wrapTextLines(ctx, subtitleText, leftW);
      const subStep = fs === 'handwriting' ? 54 : 48;
      for (const line of subLines.slice(0, 3)) {
        ctx.fillText(line, margin, ty);
        ty += subStep;
      }
    }

    // Author & Date prominently at bottom of cover column
    const metaLineY = dim.pxH - margin - 108;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, metaLineY);
    ctx.lineTo(margin + leftW, metaLineY);
    ctx.stroke();

    const colHalf = leftW / 2;
    if (authorText) {
      ctx.fillStyle = palette.mutedText;
      ctx.font = '500 18px "IBM Plex Mono", "Noto Sans KR", monospace';
      ctx.fillText('이름', margin, metaLineY + 38);

      ctx.fillStyle = palette.primaryText;
      ctx.font = makeCanvasFont(fs, 600, 32);
      ctx.fillText(authorText, margin, metaLineY + 84);
    }

    if (dateText) {
      const dateX = authorText ? margin + colHalf : margin;
      ctx.fillStyle = palette.mutedText;
      ctx.font = '500 18px "IBM Plex Mono", "Noto Sans KR", monospace';
      ctx.fillText('날짜', dateX, metaLineY + 38);

      ctx.fillStyle = palette.secondaryText;
      ctx.font = '500 30px "IBM Plex Mono", "Noto Sans KR", monospace';
      ctx.fillText(dateText, dateX, metaLineY + 84);
    }
  } else {
    const contentW = dim.pxW - margin * 2;

    ctx.fillStyle = palette.mutedText;
    ctx.font = '500 22px "IBM Plex Mono", "Noto Sans KR", monospace';
    ctx.fillText('PHOTO ALBUM', margin, margin + 28);

    ctx.fillStyle = palette.primaryText;
    ctx.font = makeCanvasFont(fs, 600, 70);
    const titleLines = wrapTextLines(ctx, titleText, contentW);
    let ty = margin + 124;
    const titleStep = fs === 'handwriting' ? 98 : 90;
    for (const line of titleLines.slice(0, 2)) {
      ctx.fillText(line, margin, ty);
      ty += titleStep;
    }

    if (subtitleText) {
      ty += 4;
      ctx.fillStyle = palette.secondaryText;
      ctx.font = makeCanvasFont(fs, 500, 32);
      const subLines = wrapTextLines(ctx, subtitleText, contentW);
      const subStep = fs === 'handwriting' ? 50 : 44;
      for (const line of subLines.slice(0, 2)) {
        ctx.fillText(line, margin, ty);
        ty += subStep;
      }
    }

    const imgTop = ty + 32;
    const bottomFooterReserve = 120;
    const imgH = dim.pxH - margin - bottomFooterReserve - imgTop;
    drawContainedImage(
      ctx,
      heroImg,
      margin,
      imgTop,
      contentW,
      imgH,
      photos[0]?.fileName ?? '',
      settings.theme
    );

    const footerLineY = dim.pxH - margin - 74;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, footerLineY);
    ctx.lineTo(dim.pxW - margin, footerLineY);
    ctx.stroke();

    if (authorText) {
      ctx.fillStyle = palette.primaryText;
      ctx.font = makeCanvasFont(fs, 600, 32);
      ctx.fillText(authorText, margin, dim.pxH - margin - 18);
    }

    if (dateText) {
      ctx.fillStyle = palette.secondaryText;
      ctx.font = '500 28px "IBM Plex Mono", "Noto Sans KR", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(dateText, dim.pxW - margin, dim.pxH - margin - 18);
      ctx.textAlign = 'left';
    }
  }

  return canvas;
}

async function renderClosingCanvas(
  settings: AlbumSettings
): Promise<HTMLCanvasElement> {
  const dim = A4_DIMENSIONS[settings.orientation];
  const canvas = document.createElement('canvas');
  canvas.width = dim.pxW;
  canvas.height = dim.pxH;
  const ctx = canvas.getContext('2d')!;

  const palette = CANVAS_THEME_COLORS[settings.theme];
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, dim.pxW, dim.pxH);

  const margin = 120;
  const fs = settings.fontStyle;

  ctx.fillStyle = palette.mutedText;
  ctx.font = '500 22px "IBM Plex Mono", "Noto Sans KR", monospace';
  ctx.fillText('EPILOGUE', margin, margin + 32);

  const messageText = settings.closingMessage.trim();
  const maxTextW = Math.min(1200, dim.pxW - margin * 2 - 80);

  if (messageText) {
    ctx.fillStyle = palette.primaryText;
    ctx.font = makeCanvasFont(fs, 500, 42);
    const lines = wrapTextLines(ctx, messageText, maxTextW);
    const lineHeight = fs === 'handwriting' ? 74 : 68;
    const totalTextH = lines.length * lineHeight;
    const centerY = dim.pxH / 2;
    let startY = centerY - totalTextH / 2 + 24;

    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dim.pxW / 2 - 48, startY - 72);
    ctx.lineTo(dim.pxW / 2 + 48, startY - 72);
    ctx.stroke();

    ctx.textAlign = 'center';
    for (const line of lines.slice(0, 10)) {
      ctx.fillText(line, dim.pxW / 2, startY);
      startY += lineHeight;
    }
    ctx.textAlign = 'left';

    ctx.beginPath();
    ctx.moveTo(dim.pxW / 2 - 48, startY + 24);
    ctx.lineTo(dim.pxW / 2 + 48, startY + 24);
    ctx.stroke();
  }

  const footerLineY = dim.pxH - margin - 26;
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin, footerLineY);
  ctx.lineTo(dim.pxW - margin, footerLineY);
  ctx.stroke();

  const footerTextY = dim.pxH - margin + 16;
  ctx.fillStyle = palette.secondaryText;
  ctx.font = makeCanvasFont(fs, 500, 22);
  ctx.fillText(settings.albumTitle.trim() || 'Monograph Album', margin, footerTextY);

  const metaParts = [settings.coverAuthor.trim(), settings.coverDate.trim()].filter(Boolean);
  if (metaParts.length > 0) {
    ctx.fillStyle = palette.secondaryText;
    ctx.font = makeCanvasFont(fs, 500, 22);
    ctx.textAlign = 'right';
    ctx.fillText(metaParts.join('  ·  '), dim.pxW - margin, footerTextY);
    ctx.textAlign = 'left';
  }

  return canvas;
}

async function renderPhotoCanvas(
  photo: AlbumPhoto,
  index: number,
  totalPhotos: number,
  settings: AlbumSettings
): Promise<HTMLCanvasElement> {
  const dim = A4_DIMENSIONS[settings.orientation];
  const canvas = document.createElement('canvas');
  canvas.width = dim.pxW;
  canvas.height = dim.pxH;
  const ctx = canvas.getContext('2d')!;

  const palette = CANVAS_THEME_COLORS[settings.theme];
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, dim.pxW, dim.pxH);

  const margin = 96;
  const footerHeight = 64;
  const pageNumText = `${String(index + 1).padStart(2, '0')} / ${String(
    totalPhotos
  ).padStart(2, '0')}`;
  const fs = settings.fontStyle;

  const img = await loadImageElement(photo.src);

  if (settings.orientation === 'landscape') {
    const gap = 72;
    const contentW = dim.pxW - margin * 2;
    const contentH = dim.pxH - margin * 2 - footerHeight;
    const photoBoxW = Math.round(contentW * 0.63);
    const textBoxX = margin + photoBoxW + gap;
    const textBoxW = contentW - photoBoxW - gap;

    drawContainedImage(
      ctx,
      img,
      margin,
      margin,
      photoBoxW,
      contentH,
      photo.fileName,
      settings.theme
    );

    ctx.fillStyle = palette.mutedText;
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText(`No. ${String(index + 1).padStart(2, '0')}`, textBoxX, margin + 40);

    const displayTitle = photo.title.trim() || '제목 없음';
    ctx.fillStyle = photo.title.trim() ? palette.primaryText : palette.placeholderText;
    ctx.font = makeCanvasFont(fs, 600, 44);
    const titleLines = wrapTextLines(ctx, displayTitle, textBoxW);
    let cursorY = margin + 108;
    const titleStep = fs === 'handwriting' ? 66 : 60;
    for (const line of titleLines.slice(0, 4)) {
      ctx.fillText(line, textBoxX, cursorY);
      cursorY += titleStep;
    }

    cursorY += 12;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(textBoxX, cursorY);
    ctx.lineTo(textBoxX + 64, cursorY);
    ctx.stroke();

    cursorY += 50;
    const displayDesc = photo.description.trim();
    if (displayDesc) {
      ctx.fillStyle = palette.secondaryText;
      ctx.font = makeCanvasFont(fs, 400, 26);
      const descLines = wrapTextLines(ctx, displayDesc, textBoxW);
      const descStep = fs === 'handwriting' ? 46 : 42;
      const maxY = margin + contentH - 16;
      for (const line of descLines) {
        if (cursorY > maxY) break;
        ctx.fillText(line, textBoxX, cursorY);
        cursorY += descStep;
      }
    }
  } else {
    const contentW = dim.pxW - margin * 2;
    const contentH = dim.pxH - margin * 2 - footerHeight;
    const photoBoxH = Math.round(contentH * 0.62);
    const gap = 54;

    drawContainedImage(
      ctx,
      img,
      margin,
      margin,
      contentW,
      photoBoxH,
      photo.fileName,
      settings.theme
    );

    let cursorY = margin + photoBoxH + gap;

    ctx.fillStyle = palette.mutedText;
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText(`No. ${String(index + 1).padStart(2, '0')}`, margin, cursorY);

    cursorY += 54;
    const displayTitle = photo.title.trim() || '제목 없음';
    ctx.fillStyle = photo.title.trim() ? palette.primaryText : palette.placeholderText;
    ctx.font = makeCanvasFont(fs, 600, 44);
    const titleLines = wrapTextLines(ctx, displayTitle, contentW);
    const titleStep = fs === 'handwriting' ? 64 : 58;
    for (const line of titleLines.slice(0, 2)) {
      ctx.fillText(line, margin, cursorY);
      cursorY += titleStep;
    }

    cursorY += 14;
    const displayDesc = photo.description.trim();
    if (displayDesc) {
      ctx.fillStyle = palette.secondaryText;
      ctx.font = makeCanvasFont(fs, 400, 26);
      const descLines = wrapTextLines(ctx, displayDesc, contentW);
      const descStep = fs === 'handwriting' ? 46 : 42;
      const maxY = margin + contentH - 12;
      for (const line of descLines) {
        if (cursorY > maxY) break;
        ctx.fillText(line, margin, cursorY);
        cursorY += descStep;
      }
    }
  }

  const footerLineY = dim.pxH - margin - 26;
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin, footerLineY);
  ctx.lineTo(dim.pxW - margin, footerLineY);
  ctx.stroke();

  const footerTextY = dim.pxH - margin + 12;
  ctx.fillStyle = palette.mutedText;
  ctx.font = makeCanvasFont(fs, 400, 20);
  ctx.fillText(settings.albumTitle.trim() || 'Monograph Album', margin, footerTextY);

  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(pageNumText, dim.pxW - margin, footerTextY);
  ctx.textAlign = 'left';

  return canvas;
}

export async function exportAlbumToPdf(
  photos: AlbumPhoto[],
  settings: AlbumSettings,
  onProgress?: ExportProgressCallback
): Promise<void> {
  if (photos.length === 0) return;

  await ensureAlbumFontsLoaded(settings, photos);

  const dim = A4_DIMENSIONS[settings.orientation];
  const pdf = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const totalSteps =
    photos.length +
    (settings.includeCover ? 1 : 0) +
    (settings.includeClosing ? 1 : 0);
  let step = 0;

  if (settings.includeCover) {
    const coverCanvas = await renderCoverCanvas(settings, photos);
    pdf.addImage(
      coverCanvas.toDataURL('image/jpeg', 0.92),
      'JPEG',
      0,
      0,
      dim.widthMm,
      dim.heightMm,
      undefined,
      'FAST'
    );
    step += 1;
    onProgress?.(step, totalSteps);
  }

  for (let i = 0; i < photos.length; i++) {
    if (i > 0 || settings.includeCover) {
      pdf.addPage('a4', settings.orientation);
    }
    const pageCanvas = await renderPhotoCanvas(photos[i], i, photos.length, settings);
    pdf.addImage(
      pageCanvas.toDataURL('image/jpeg', 0.92),
      'JPEG',
      0,
      0,
      dim.widthMm,
      dim.heightMm,
      undefined,
      'FAST'
    );
    step += 1;
    onProgress?.(step, totalSteps);
  }

  if (settings.includeClosing) {
    pdf.addPage('a4', settings.orientation);
    const closingCanvas = await renderClosingCanvas(settings);
    pdf.addImage(
      closingCanvas.toDataURL('image/jpeg', 0.92),
      'JPEG',
      0,
      0,
      dim.widthMm,
      dim.heightMm,
      undefined,
      'FAST'
    );
    step += 1;
    onProgress?.(step, totalSteps);
  }

  const filename = `${sanitizeFileName(settings.albumTitle)}.pdf`;
  pdf.save(filename);
}

export async function exportCurrentPageToPng(
  photos: AlbumPhoto[],
  settings: AlbumSettings,
  activeSlot: number
): Promise<void> {
  if (photos.length === 0) return;

  await ensureAlbumFontsLoaded(settings, photos);

  let canvas: HTMLCanvasElement;
  let pageSuffix: string;

  if (activeSlot === -1 && settings.includeCover) {
    canvas = await renderCoverCanvas(settings, photos);
    pageSuffix = '표지';
  } else if (activeSlot === photos.length && settings.includeClosing) {
    canvas = await renderClosingCanvas(settings);
    pageSuffix = '마무리';
  } else {
    const idx = Math.max(0, Math.min(activeSlot, photos.length - 1));
    canvas = await renderPhotoCanvas(photos[idx], idx, photos.length, settings);
    pageSuffix = String(idx + 1).padStart(2, '0');
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFileName(settings.albumTitle)}_${pageSuffix}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (blob) {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
