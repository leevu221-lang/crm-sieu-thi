import React from 'react';
import { createPortal } from 'react-dom';
import {
  BrandConfig,
  ComputedPrintLayout,
  StickerContentData,
  StickerRendererKey,
  StickerStyleConfig,
} from '../types';
import { StickerPrintSheet } from './StickerPrintSheet';

interface StickerPrintPortalProps {
  layout: ComputedPrintLayout;
  rendererKey: StickerRendererKey;
  viewBoxWidth: number;
  viewBoxHeight: number;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  showCutLines: boolean;
  /** Optional ref callback to collect sheet SVG nodes for multi-page PDF export */
  registerSheetSvg?: (pageIndex: number, el: SVGSVGElement | null) => void;
}

/**
 * Isolated @media print Portal mounted directly under document.body.
 * - Completely separated from Screen UI
 * - Exact mm @page size (A4 portrait, A4 landscape, A5, or Custom mm)
 * - Resets global body zoom (0.75 on desktop in index.css) to zoom: 1 !important
 * - Hides all CRM navigation/controls during print
 * - Zero trailing blank pages
 */
export const StickerPrintPortal: React.FC<StickerPrintPortalProps> = ({
  layout,
  rendererKey,
  viewBoxWidth,
  viewBoxHeight,
  content,
  style,
  brand,
  showCutLines,
  registerSheetSvg,
}) => {
  if (typeof document === 'undefined') return null;

  const pageW = layout.paperWidthMm;
  const pageH = layout.paperHeightMm;
  const printPageHeightMm = Math.max(20, pageH - 0.2);

  return createPortal(
    <>
      <style type="text/css">
        {`
          .sticker-studio-print-portal {
            position: fixed;
            left: -99999px;
            top: 0;
            opacity: 0;
            pointer-events: none;
            z-index: -1;
          }

          @media print {
            @page {
              size: ${pageW}mm ${pageH}mm;
              margin: 0 !important;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              width: ${pageW}mm !important;
              height: auto !important;
              min-height: 0 !important;
              overflow: visible !important;
              background: #ffffff !important;
              zoom: 1 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body > *:not(.sticker-studio-print-portal) {
              display: none !important;
            }
            #root {
              display: none !important;
            }
            .sticker-studio-print-portal {
              display: block !important;
              position: static !important;
              left: auto !important;
              top: auto !important;
              opacity: 1 !important;
              pointer-events: auto !important;
              z-index: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              width: ${pageW}mm !important;
              height: auto !important;
              background: #ffffff !important;
            }
            .studio-print-page {
              display: block !important;
              width: ${pageW}mm !important;
              height: ${printPageHeightMm}mm !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              background: #ffffff !important;
              box-sizing: border-box !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .studio-print-page.studio-has-next-page {
              page-break-after: always !important;
              break-after: page !important;
            }
            .studio-print-page:last-child {
              page-break-after: auto !important;
              break-after: auto !important;
            }
            .studio-vector-sheet {
              box-shadow: none !important;
              border: none !important;
              margin: 0 !important;
            }
          }
        `}
      </style>

      <div className="sticker-studio-print-portal" aria-hidden="true">
        {layout.pages.map((page, idx) => (
          <div
            key={`print-page-${page.pageIndex}`}
            className={`studio-print-page ${idx < layout.pages.length - 1 ? 'studio-has-next-page' : ''}`}
            style={{
              width: `${pageW}mm`,
              height: `${printPageHeightMm}mm`,
              boxSizing: 'border-box',
              overflow: 'hidden',
              backgroundColor: '#ffffff',
            }}
          >
            <StickerPrintSheet
              page={page}
              layout={layout}
              rendererKey={rendererKey}
              viewBoxWidth={viewBoxWidth}
              viewBoxHeight={viewBoxHeight}
              content={content}
              style={style}
              brand={brand}
              showCutLines={showCutLines}
              prefix="studio-print"
              forPrint={true}
              svgRef={(el) => registerSheetSvg?.(page.pageIndex, el)}
            />
          </div>
        ))}
      </div>
    </>,
    document.body
  );
};
