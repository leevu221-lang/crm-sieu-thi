import { PAPER_FORMAT_SPECS } from '../constants/brandPresets';
import {
  ComputedPrintLayout,
  ComputedPrintPage,
  PrintSettings,
  PrintSlotPosition,
} from '../types';

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

export function getPaperDimensionsMm(settings: PrintSettings): {
  widthMm: number;
  heightMm: number;
  orientation: 'portrait' | 'landscape';
} {
  if (settings.paperFormat === 'custom') {
    const widthMm = clamp(Number(settings.customPaperWidthMm) || 210, 40, 594);
    const heightMm = clamp(Number(settings.customPaperHeightMm) || 297, 40, 841);
    return {
      widthMm,
      heightMm,
      orientation: widthMm > heightMm ? 'landscape' : 'portrait',
    };
  }
  const spec = PAPER_FORMAT_SPECS[settings.paperFormat] || PAPER_FORMAT_SPECS['a4-portrait'];
  return {
    widthMm: spec.widthMm,
    heightMm: spec.heightMm,
    orientation: spec.orientation,
  };
}

/**
 * Pure Vector Print Layout Calculator (exact mm precision).
 * - Automatically computes maximum non-overflowing sticker dimensions preserving aspect ratio
 * - Supports single-sticker mode, custom cols × rows grid, custom margins & gaps, manual mm override
 * - Paginates cleanly across multiple pages with zero trailing blank pages
 */
export function computePrintLayout(
  settings: PrintSettings,
  viewBoxWidth: number,
  viewBoxHeight: number
): ComputedPrintLayout {
  const { widthMm: paperWidthMm, heightMm: paperHeightMm, orientation } = getPaperDimensionsMm(settings);

  const effectiveCols = settings.mode === 'single' ? 1 : clamp(Math.round(settings.cols || 1), 1, 10);
  const effectiveRows = settings.mode === 'single' ? 1 : clamp(Math.round(settings.rows || 1), 1, 12);
  const perPage = effectiveCols * effectiveRows;
  const totalQuantity = clamp(Math.round(settings.quantity || 1), 1, 300);
  const totalPages = Math.max(1, Math.ceil(totalQuantity / perPage));

  const mTop = clamp(Number(settings.marginTopMm) || 0, 0, Math.floor(paperHeightMm * 0.35));
  const mRight = clamp(
    Number(settings.uniformMargin ? settings.marginTopMm : settings.marginRightMm) || 0,
    0,
    Math.floor(paperWidthMm * 0.35)
  );
  const mBottom = clamp(
    Number(settings.uniformMargin ? settings.marginTopMm : settings.marginBottomMm) || 0,
    0,
    Math.floor(paperHeightMm * 0.35)
  );
  const mLeft = clamp(
    Number(settings.uniformMargin ? settings.marginTopMm : settings.marginLeftMm) || 0,
    0,
    Math.floor(paperWidthMm * 0.35)
  );

  const gapMm = settings.mode === 'single' ? 0 : clamp(Number(settings.gapMm) || 0, 0, 40);

  const printableWidthMm = Math.max(10, paperWidthMm - mLeft - mRight);
  const printableHeightMm = Math.max(10, paperHeightMm - mTop - mBottom);

  const totalGapW = (effectiveCols - 1) * gapMm;
  const totalGapH = (effectiveRows - 1) * gapMm;

  const cellWidthMm = Math.max(8, (printableWidthMm - totalGapW) / effectiveCols);
  const cellHeightMm = Math.max(8, (printableHeightMm - totalGapH) / effectiveRows);

  const safeVbW = Math.max(1, viewBoxWidth);
  const safeVbH = Math.max(1, viewBoxHeight);
  const aspectRatio = safeVbW / safeVbH;

  // Largest sticker that fits inside one grid cell while maintaining exact aspect ratio
  let maxFitWidthMm: number;
  let maxFitHeightMm: number;
  if (cellWidthMm / cellHeightMm > aspectRatio) {
    maxFitHeightMm = cellHeightMm;
    maxFitWidthMm = cellHeightMm * aspectRatio;
  } else {
    maxFitWidthMm = cellWidthMm;
    maxFitHeightMm = cellWidthMm / aspectRatio;
  }

  let stickerWidthMm = maxFitWidthMm;
  let stickerHeightMm = maxFitHeightMm;
  let isOverflowingCell = false;

  if (settings.sizeMode === 'manual') {
    const reqW = clamp(Number(settings.manualWidthMm) || maxFitWidthMm, 15, paperWidthMm);
    const reqH = settings.lockAspectRatio
      ? reqW / aspectRatio
      : clamp(Number(settings.manualHeightMm) || maxFitHeightMm, 15, paperHeightMm);

    if (reqW > cellWidthMm + 0.05 || reqH > cellHeightMm + 0.05) {
      isOverflowingCell = true;
      // Scale down safely inside cell during print to guarantee no clipping/page overflow
      const clampScale = Math.min(cellWidthMm / reqW, cellHeightMm / reqH);
      stickerWidthMm = reqW * clampScale;
      stickerHeightMm = reqH * clampScale;
    } else {
      stickerWidthMm = reqW;
      stickerHeightMm = reqH;
    }
  }

  // Round cleanly to 0.1mm
  stickerWidthMm = Math.round(stickerWidthMm * 10) / 10;
  stickerHeightMm = Math.round(stickerHeightMm * 10) / 10;

  // Center the entire grid block cleanly inside the printable area
  const usedBlockWidth = effectiveCols * stickerWidthMm + totalGapW;
  const usedBlockHeight = effectiveRows * stickerHeightMm + totalGapH;
  const startX = mLeft + Math.max(0, (printableWidthMm - usedBlockWidth) / 2);
  const startY = mTop + Math.max(0, (printableHeightMm - usedBlockHeight) / 2);

  const pages: ComputedPrintPage[] = [];
  for (let p = 0; p < totalPages; p++) {
    const slots: PrintSlotPosition[] = [];
    const remaining = totalQuantity - p * perPage;
    const countOnPage = Math.min(perPage, remaining);

    for (let i = 0; i < countOnPage; i++) {
      const row = Math.floor(i / effectiveCols);
      const col = i % effectiveCols;
      slots.push({
        slotIndex: i,
        globalIndex: p * perPage + i,
        row,
        col,
        xMm: Math.round((startX + col * (stickerWidthMm + gapMm)) * 100) / 100,
        yMm: Math.round((startY + row * (stickerHeightMm + gapMm)) * 100) / 100,
        widthMm: stickerWidthMm,
        heightMm: stickerHeightMm,
      });
    }

    pages.push({ pageIndex: p, slots });
  }

  return {
    paperWidthMm,
    paperHeightMm,
    orientation,
    effectiveCols,
    effectiveRows,
    perPage,
    totalQuantity,
    totalPages,
    printableWidthMm: Math.round(printableWidthMm * 10) / 10,
    printableHeightMm: Math.round(printableHeightMm * 10) / 10,
    cellWidthMm: Math.round(cellWidthMm * 10) / 10,
    cellHeightMm: Math.round(cellHeightMm * 10) / 10,
    maxFitWidthMm: Math.round(maxFitWidthMm * 10) / 10,
    maxFitHeightMm: Math.round(maxFitHeightMm * 10) / 10,
    stickerWidthMm,
    stickerHeightMm,
    isOverflowingCell,
    pages,
  };
}
