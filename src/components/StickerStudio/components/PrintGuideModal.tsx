import React from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, CheckCircle2, Smartphone, FileText } from 'lucide-react';
import { ComputedPrintLayout } from '../types';

interface PrintGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPrintNow: () => void;
  onExportPdf: () => void;
  layout: ComputedPrintLayout;
}

/**
 * TNB-inspired Chrome Print & Mobile PDF Print Guide Modal
 */
export const PrintGuideModal: React.FC<PrintGuideModalProps> = ({
  isOpen,
  onClose,
  onPrintNow,
  onExportPdf,
  layout,
}) => {
  if (!isOpen || typeof document === 'undefined') return null;

  const paperLabel =
    layout.paperWidthMm === 210 && layout.paperHeightMm === 297
      ? 'A4 (Dọc)'
      : layout.paperWidthMm === 297 && layout.paperHeightMm === 210
      ? 'A4 (Ngang)'
      : layout.paperWidthMm === 148 && layout.paperHeightMm === 210
      ? 'A5 (Dọc)'
      : layout.paperWidthMm === 210 && layout.paperHeightMm === 148
      ? 'A5 (Ngang)'
      : `${layout.paperWidthMm} × ${layout.paperHeightMm} mm`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 print:hidden"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[20px] max-w-[640px] w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-[20px] py-[16px] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-[12px]">
            <div className="w-[40px] h-[40px] rounded-[14px] bg-amber-400 text-slate-950 flex items-center justify-center shadow-md shrink-0">
              <Printer size={20} />
            </div>
            <div>
              <h3 className="text-[15px] sm:text-[17px] font-black uppercase tracking-tight">
                Hướng Dẫn In Chuẩn Vector (100% Khổ Giấy)
              </h3>
              <p className="text-[11.5px] text-slate-300 font-medium">
                Đang cấu hình: {paperLabel} • {layout.totalQuantity} tem ({layout.totalPages} trang)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-[34px] h-[34px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-[16px] sm:p-[20px] overflow-y-auto space-y-[16px]">
          {/* Desktop Chrome Guide (TNB style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
            <div className="bg-slate-50 rounded-[16px] p-[16px] border border-slate-200 space-y-[10px]">
              <div className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                <span>Trên Máy Tính (Google Chrome)</span>
              </div>
              <ul className="space-y-2 text-[12.5px] text-slate-700 font-semibold leading-snug">
                <li>1. Bấm nút <strong>IN NGAY</strong> hoặc nhấn <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px]">Ctrl + P</code>.</li>
                <li>2. Mở mục <strong>Cài đặt khác (More settings)</strong>.</li>
                <li>3. Khổ giấy (Paper size): chọn <strong>{paperLabel}</strong>.</li>
                <li>4. Lề (Margins): chọn <strong>None (Không có)</strong>.</li>
                <li>5. Tỷ lệ (Scale): chọn <strong>100% (Default)</strong>.</li>
                <li>6. Tích chọn <strong>Background graphics</strong> (Đồ họa nền).</li>
                <li>7. <strong>Bỏ chọn</strong> Headers and footers để không in URL.</li>
              </ul>
            </div>

            {/* Mock Chrome Settings Visual */}
            <div className="bg-white rounded-2xl p-3.5 border border-slate-300 shadow-inner text-[11.5px] text-slate-800 space-y-2.5 select-none">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-bold border-2 border-rose-500 px-2 py-0.5 rounded text-slate-900">
                  More settings
                </span>
                <span className="text-slate-400 font-bold">▲</span>
              </div>
              <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                <span className="text-slate-500">Paper size</span>
                <div className="border-2 border-rose-500 rounded px-2 py-1 font-bold bg-rose-50/30 flex justify-between">
                  <span>{paperLabel}</span>
                  <span className="text-[9px]">▼</span>
                </div>
              </div>
              <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                <span className="text-slate-500">Margins</span>
                <div className="border-2 border-rose-500 rounded px-2 py-1 font-bold bg-rose-50/30 flex justify-between">
                  <span>None</span>
                  <span className="text-[9px]">▼</span>
                </div>
              </div>
              <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                <span className="text-slate-500">Scale</span>
                <div className="border-2 border-rose-500 rounded px-2 py-1 font-bold bg-rose-50/30 flex justify-between">
                  <span>100%</span>
                  <span className="text-[9px]">▼</span>
                </div>
              </div>
              <div className="grid grid-cols-[95px_1fr] items-start gap-2 pt-1">
                <span className="text-slate-500">Options</span>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="w-3.5 h-3.5 rounded-sm border border-slate-400 inline-block" />
                    <span>Headers and footers <strong className="text-rose-600">(Tắt)</strong></span>
                  </div>
                  <div className="flex items-center gap-2 border-2 border-rose-500 rounded px-1.5 py-1 bg-rose-50/30">
                    <span className="w-3.5 h-3.5 rounded-sm bg-blue-600 text-white inline-flex items-center justify-center text-[10px] font-black">
                      ✓
                    </span>
                    <span className="font-bold text-slate-900">Background graphics</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile / Brother iPrint&Scan Guide */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-3.5 flex items-start gap-3">
            <Smartphone size={20} className="text-blue-600 shrink-0 mt-0.5" />
            <div className="text-[12px] text-slate-700 leading-relaxed">
              <div className="font-black text-blue-950 uppercase text-[11.5px] mb-0.5">
                In từ Điện Thoại (iPhone / Android / Brother iPrint&Scan)
              </div>
              Bấm nút <strong>Xuất PDF Chuẩn In</strong> để tải file PDF đúng từng mm khổ giấy (240 DPI sắc nét), sau đó chia sẻ trực tiếp sang app <strong>Brother iPrint&Scan</strong> hoặc <strong>AirPrint</strong>.
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-[20px] py-[14px] bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-[10px] shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExportPdf();
            }}
            className="px-[16px] py-[10px] rounded-[12px] bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-black uppercase tracking-wide flex items-center gap-[8px] shadow-sm cursor-pointer transition-colors"
          >
            <FileText size={15} />
            <span>Xuất PDF Chuẩn In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              setTimeout(onPrintNow, 80);
            }}
            className="px-[18px] py-[10px] rounded-[12px] text-slate-950 text-[12px] font-black uppercase tracking-wide flex items-center gap-[8px] shadow-sm hover:brightness-95 cursor-pointer transition-all"
            style={{ backgroundColor: '#FFD400', border: '1px solid #d4af00' }}
          >
            <Printer size={15} />
            <span>Bấm Để In Ngay</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
