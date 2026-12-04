import React from 'react';
import {
  BrandConfig,
  ComputedPrintLayout,
  ComputedPrintPage,
  StickerContentData,
  StickerRendererKey,
  StickerStyleConfig,
} from '../types';
import { StickerArtworkGroup } from '../renderers/StickerSvgRenderer';

interface StickerPrintSheetProps {
  page: ComputedPrintPage;
  layout: ComputedPrintLayout;
  rendererKey: StickerRendererKey;
  viewBoxWidth: number;
  viewBoxHeight: number;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  showCutLines: boolean;
  prefix: string;
  /** When true, locks exact physical mm dimensions for @media print; when false, fits screen preview container cleanly */
  forPrint?: boolean;
  svgRef?: React.Ref<SVGSVGElement>;
}

/**
 * Pure Vector SVG Sheet Renderer (10 SVG units = 1 mm).
 * Guarantees zero raster blur, 1:1 physical mm sizing, exact margins/gaps, and optional cut marks.
 */
export const StickerPrintSheet: React.FC<StickerPrintSheetProps> = ({
  page,
  layout,
  rendererKey,
  viewBoxWidth,
  viewBoxHeight,
  content,
  style,
  brand,
  showCutLines,
  prefix,
  forPrint = false,
  svgRef,
}) => {
  const U = 10; // 10 SVG units per 1mm
  const sheetW = Math.round(layout.paperWidthMm * U);
  const sheetH = Math.round(layout.paperHeightMm * U);

  // Use a 0.2mm height safety margin only in print mode so Chrome never spills a phantom blank page
  const printHeightMm = Math.max(20, layout.paperHeightMm - 0.2);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${sheetW} ${sheetH}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Trang in ${page.pageIndex + 1} (${layout.paperWidthMm}x${layout.paperHeightMm}mm)`}
      className="studio-vector-sheet"
      style={
        forPrint
          ? {
              width: `${layout.paperWidthMm}mm`,
              height: `${printHeightMm}mm`,
              minWidth: `${layout.paperWidthMm}mm`,
              maxWidth: `${layout.paperWidthMm}mm`,
              minHeight: `${printHeightMm}mm`,
              maxHeight: `${printHeightMm}mm`,
              display: 'block',
              backgroundColor: '#ffffff',
              boxSizing: 'border-box',
              margin: '0 auto',
              overflow: 'hidden',
            }
          : {
              width: '100%',
              height: 'auto',
              display: 'block',
              backgroundColor: '#ffffff',
              boxSizing: 'border-box',
            }
      }
    >
      {/* Pure crisp white sheet background */}
      <rect x="0" y="0" width={sheetW} height={sheetH} fill="#ffffff" />

      {/* Render each sticker slot as exact transformed vector group */}
      {page.slots.map((slot) => {
        const xU = slot.xMm * U;
        const yU = slot.yMm * U;
        const wU = slot.widthMm * U;
        const hU = slot.heightMm * U;
        const scaleX = wU / Math.max(1, viewBoxWidth);
        const scaleY = hU / Math.max(1, viewBoxHeight);

        return (
          <g key={`${prefix}-p${page.pageIndex}-s${slot.slotIndex}`}>
            {showCutLines && (
              <g>
                {/* Dashed cut bounding box */}
                <rect
                  x={xU}
                  y={yU}
                  width={wU}
                  height={hU}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                  strokeDasharray="16 12"
                />
                {/* Corner crop ticks */}
                <g stroke="#475569" strokeWidth="3">
                  <line x1={xU - 14} y1={yU} x2={xU - 4} y2={yU} />
                  <line x1={xU} y1={yU - 14} x2={xU} y2={yU - 4} />
                  <line x1={xU + wU + 4} y1={yU} x2={xU + wU + 14} y2={yU} />
                  <line x1={xU + wU} y1={yU - 14} x2={xU + wU} y2={yU - 4} />
                  <line x1={xU - 14} y1={yU + hU} x2={xU - 4} y2={yU + hU} />
                  <line x1={xU} y1={yU + hU + 4} x2={xU} y2={yU + hU + 14} />
                  <line x1={xU + wU + 4} y1={yU + hU} x2={xU + wU + 14} y2={yU + hU} />
                  <line x1={xU + wU} y1={yU + hU + 4} x2={xU + wU} y2={yU + hU + 14} />
                </g>
              </g>
            )}

            <g transform={`translate(${xU.toFixed(2)}, ${yU.toFixed(2)}) scale(${scaleX.toFixed(5)}, ${scaleY.toFixed(5)})`}>
              <StickerArtworkGroup
                rendererKey={rendererKey}
                content={content}
                style={style}
                brand={brand}
                instanceId={`${prefix}-p${page.pageIndex}-s${slot.slotIndex}`}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
};
