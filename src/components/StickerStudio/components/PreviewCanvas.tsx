import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Printer,
  Download,
  FileCode2,
  FileText,
  HelpCircle,
  Eye,
  Grid,
  ChevronLeft,
  ChevronRight,
  Scissors,
  AlertTriangle,
} from 'lucide-react';
import {
  AnyStudioTemplate,
  BrandConfig,
  ComputedPrintLayout,
  PrintSettings,
  StickerContentData,
  StickerStyleConfig,
} from '../types';
import { StandaloneStickerSvg } from '../renderers/StickerSvgRenderer';
import { StickerPrintSheet } from './StickerPrintSheet';

interface PreviewCanvasProps {
  template: AnyStudioTemplate;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  printSettings: PrintSettings;
  layout: ComputedPrintLayout;
  singleSvgRef: React.RefObject<SVGSVGElement | null>;
  isExporting: 'png' | 'svg' | 'pdf' | null;
  onToggleCutLines: () => void;
  onPrintNow: () => void;
  onExportPng: () => void;
  onExportSvg: () => void;
  onExportPdf: () => void;
  onOpenPrintGuide: () => void;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  template,
  content,
  style,
  brand,
  printSettings,
  layout,
  singleSvgRef,
  isExporting,
  onToggleCutLines,
  onPrintNow,
  onExportPng,
  onExportSvg,
  onExportPdf,
  onOpenPrintGuide,
}) => {
  const [viewMode, setViewMode] = useState<'single' | 'sheet'>('single');
  const [zoom, setZoom] = useState<number>(100);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  const safePageIdx = Math.min(activePageIndex, Math.max(0, layout.pages.length - 1));
  const currentPage = layout.pages[safePageIdx] || layout.pages[0];

  const isCircle = template.shape === 'circle';
  const dimLabel = isCircle
    ? `Ø ${layout.stickerWidthMm} mm`
    : `${layout.stickerWidthMm} × ${layout.stickerHeightMm} mm`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden lg:h-[calc(100vh-230px)] lg:min-h-[600px]">
      {/* Top Canvas Toolbar */}
      <div className="px-[12px] py-[10px] border-b border-slate-200/80 bg-slate-50/80 flex flex-wrap items-center justify-between gap-[8px] shrink-0">
        {/* View Switcher: Single Sticker vs Full Print Sheet */}
        <div className="flex items-center gap-[4px] bg-slate-200/80 p-[4px] rounded-[12px]">
          <button
            type="button"
            onClick={() => setViewMode('single')}
            className={`px-[12px] py-[6px] rounded-[9px] text-[11.5px] font-black flex items-center gap-[6px] transition-all cursor-pointer ${
              viewMode === 'single'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye size={14} />
            <span>Xem 1 Tem</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('sheet')}
            className={`px-[12px] py-[6px] rounded-[9px] text-[11.5px] font-black flex items-center gap-[6px] transition-all cursor-pointer ${
              viewMode === 'sheet'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid size={14} />
            <span>Trang In ({layout.totalPages} tr)</span>
          </button>
        </div>

        {/* Zoom & Cut-line Controls */}
        <div className="flex items-center gap-[6px]">
          {viewMode === 'sheet' && (
            <button
              type="button"
              onClick={onToggleCutLines}
              className={`px-[10px] py-[6px] rounded-[10px] text-[11px] font-bold flex items-center gap-[5px] border transition-all cursor-pointer ${
                printSettings.showCutLines
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Bật/tắt đường viền cắt tem khi in"
            >
              <Scissors size={13} />
              <span className="hidden sm:inline">Viền cắt</span>
            </button>
          )}

          <div className="flex items-center bg-white border border-slate-200 rounded-[10px] overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(50, z - 15))}
              className="p-[6px] hover:bg-slate-100 text-slate-600 cursor-pointer"
              title="Thu nhỏ"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="px-[8px] py-[5px] text-[11px] font-black text-slate-700 hover:bg-slate-100 border-x border-slate-200 cursor-pointer min-w-[46px]"
              title="Đặt lại 100%"
            >
              {zoom}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(175, z + 15))}
              className="p-[6px] hover:bg-slate-100 text-slate-600 cursor-pointer"
              title="Phóng to"
            >
              <ZoomIn size={14} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="p-[6px] rounded-[10px] bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer hidden sm:flex"
            title="Vừa khung"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* Overflow cell warning if user entered manual mm larger than cell */}
      {layout.isOverflowingCell && (
        <div className="px-3.5 py-2 bg-amber-50 border-b border-amber-200 text-amber-900 text-[11.5px] font-bold flex items-center gap-2 shrink-0">
          <AlertTriangle size={14} className="text-amber-600 shrink-0" />
          <span>
            Kích thước nhập tay vượt quá ô lưới ({layout.cellWidthMm}×{layout.cellHeightMm}mm) — hệ thống đã tự co an toàn về{' '}
            <strong>{dimLabel}</strong> để không bị cắt mép khi in!
          </span>
        </div>
      )}

      {/* Main Drafting Viewport */}
      <div
        className="flex-1 min-h-[340px] sm:min-h-[400px] overflow-auto flex flex-col items-center justify-center p-4 sm:p-6 relative"
        style={{
          backgroundColor: '#eef2f6',
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        {/* Hidden persistent reference SVG for single-tem PNG/SVG export even while viewing Print Sheet */}
        {viewMode === 'sheet' && (
          <div className="fixed -left-[99999px] top-0 pointer-events-none opacity-0" aria-hidden="true">
            <StandaloneStickerSvg
              svgRef={singleSvgRef}
              rendererKey={template.rendererKey}
              content={content}
              style={style}
              brand={brand}
              instanceId={`export-single-${template.id}`}
              viewBoxWidth={template.viewBoxWidth}
              viewBoxHeight={template.viewBoxHeight}
            />
          </div>
        )}

        {viewMode === 'single' ? (
          <div className="flex flex-col items-center gap-3 max-w-full">
            {/* Dimension Indicator Chip */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/85 text-white text-[11px] font-extrabold shadow-xs">
              <span>{template.name}</span>
              <span className="text-slate-400">•</span>
              <span className="text-amber-300">{dimLabel}</span>
            </div>

            {/* Live Single Sticker Vector Canvas */}
            <div
              className="transition-transform duration-150 flex items-center justify-center p-3 sm:p-4 bg-white/90 rounded-2xl border border-slate-200/90 shadow-lg"
              style={{
                width: `${Math.round(Math.min(420, Math.max(220, 340 * (zoom / 100))))}px`,
                maxWidth: '100%',
              }}
            >
              <StandaloneStickerSvg
                svgRef={singleSvgRef}
                rendererKey={template.rendererKey}
                content={content}
                style={style}
                brand={brand}
                instanceId={`live-canvas-${template.id}`}
                viewBoxWidth={template.viewBoxWidth}
                viewBoxHeight={template.viewBoxHeight}
                inlineStyle={{
                  width: '100%',
                  height: 'auto',
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 w-full">
            {/* Multi-page Sheet Navigator */}
            <div className="flex flex-wrap items-center justify-center gap-2 bg-white/95 px-3 py-1.5 rounded-full border border-slate-200 shadow-xs text-[11.5px] font-bold text-slate-700">
              <span>
                Khổ {layout.paperWidthMm}×{layout.paperHeightMm}mm • {layout.effectiveCols} cột × {layout.effectiveRows} hàng ({currentPage.slots.length} tem)
              </span>
              {layout.totalPages > 1 && (
                <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                  <button
                    type="button"
                    disabled={safePageIdx === 0}
                    onClick={() => setActivePageIndex((p) => Math.max(0, p - 1))}
                    className="p-1 rounded-full hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span className="text-blue-700 font-black px-1">
                    Trang {safePageIdx + 1} / {layout.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePageIdx >= layout.totalPages - 1}
                    onClick={() => setActivePageIndex((p) => Math.min(layout.totalPages - 1, p + 1))}
                    className="p-1 rounded-full hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Live Vector Print Sheet */}
            <div
              className="bg-white border border-slate-300 shadow-xl overflow-hidden transition-all duration-150"
              style={{
                width: `${Math.round(
                  (layout.orientation === 'landscape' ? 540 : 410) * (zoom / 100)
                )}px`,
                maxWidth: '100%',
              }}
            >
              <StickerPrintSheet
                page={currentPage}
                layout={layout}
                rendererKey={template.rendererKey}
                viewBoxWidth={template.viewBoxWidth}
                viewBoxHeight={template.viewBoxHeight}
                content={content}
                style={style}
                brand={brand}
                showCutLines={printSettings.showCutLines}
                prefix="studio-preview"
                forPrint={false}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action & Export Footer */}
      <div className="px-[12px] py-[10px] border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-[8px] shrink-0">
        {/* Spec Summary */}
        <div className="flex flex-wrap items-center gap-[6px] text-[11px] font-bold text-slate-600">
          <span className="px-[8px] py-[3px] rounded-[7px] bg-slate-100 text-slate-800 font-extrabold">
            {layout.paperWidthMm}×{layout.paperHeightMm}mm
          </span>
          <span className="px-[8px] py-[3px] rounded-[7px] bg-blue-50 text-blue-700 font-extrabold">
            Tem: {dimLabel}
          </span>
          <span className="px-[8px] py-[3px] rounded-[7px] bg-emerald-50 text-emerald-700 font-extrabold">
            {layout.totalQuantity} tem • {layout.totalPages} trang
          </span>
        </div>

        {/* Export & Print Buttons */}
        <div className="flex flex-wrap items-center gap-[6px] ml-auto">
          <button
            type="button"
            onClick={onExportSvg}
            disabled={isExporting !== null}
            className="px-[10px] py-[7px] rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11.5px] font-extrabold flex items-center gap-[5px] transition-colors cursor-pointer disabled:opacity-50"
            title="Xuất file Vector SVG sắc nét"
          >
            <FileCode2 size={14} />
            <span>{isExporting === 'svg' ? '...' : 'SVG'}</span>
          </button>
          <button
            type="button"
            onClick={onExportPng}
            disabled={isExporting !== null}
            className="px-[10px] py-[7px] rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11.5px] font-extrabold flex items-center gap-[5px] transition-colors cursor-pointer disabled:opacity-50"
            title="Xuất ảnh PNG độ phân giải cao"
          >
            <Download size={14} />
            <span>{isExporting === 'png' ? '...' : 'PNG'}</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExporting !== null}
            className="px-[12px] py-[7px] rounded-[10px] bg-rose-600 hover:bg-rose-700 text-white text-[11.5px] font-black flex items-center gap-[5px] shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Xuất PDF chuẩn từng mm (hỗ trợ nhiều trang & in trên điện thoại)"
          >
            <FileText size={14} />
            <span>{isExporting === 'pdf' ? 'Đang tạo...' : 'Xuất PDF'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenPrintGuide}
            className="p-[7px] rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="Hướng dẫn cài đặt máy in Chrome"
          >
            <HelpCircle size={15} />
          </button>
          <button
            type="button"
            onClick={onPrintNow}
            className="px-[16px] py-[7px] rounded-[10px] text-slate-950 text-[12px] font-black uppercase tracking-wide flex items-center gap-[6px] shadow-sm hover:brightness-95 active:scale-95 transition-all cursor-pointer"
            style={{ backgroundColor: '#FFD400', border: '1px solid #d4af00' }}
          >
            <Printer size={15} />
            <span>IN NGAY</span>
          </button>
        </div>
      </div>
    </div>
  );
};
