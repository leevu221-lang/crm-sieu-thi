import React, { useRef, useState } from 'react';
import {
  Type,
  Palette,
  Printer,
  RotateCcw,
  Save,
  Copy,
  Trash2,
  Store,
  Calculator,
  Upload,
  Download,
  Lock,
  Unlock,
  Check,
  Sparkles,
} from 'lucide-react';
import {
  AnyStudioTemplate,
  BrandConfig,
  ComputedPrintLayout,
  PaperFormatId,
  PrintSettings,
  StickerContentData,
  StickerFieldKey,
  StickerStyleConfig,
} from '../types';
import {
  COLOR_THEME_PRESETS,
  PAPER_FORMAT_SPECS,
  QUICK_GRID_PRESETS,
  STUDIO_FONT_OPTIONS,
} from '../constants/brandPresets';
import { calculateDiscountPercent, formatDotNumber } from '../renderers/svgHelpers';

interface EditorInspectorProps {
  template: AnyStudioTemplate;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  printSettings: PrintSettings;
  layout: ComputedPrintLayout;
  onChangeContent: (patch: Partial<StickerContentData>) => void;
  onChangeStyle: (patch: Partial<StickerStyleConfig>) => void;
  onChangePrint: (patch: Partial<PrintSettings>) => void;
  onOpenBrandModal: () => void;
  onSavePersonalTemplate: (name: string, overwriteCurrent: boolean) => void;
  onDuplicateCurrent: () => void;
  onDeleteCurrent: () => void;
  onResetDefault: () => void;
  onExportConfigJson: () => void;
  onImportConfigJson: (file: File) => void;
}

const FIELD_LABELS: Record<StickerFieldKey, { label: string; placeholder: string; multiline?: boolean; type?: 'text' | 'time' }> = {
  title: { label: 'Tiêu đề chính', placeholder: 'VD: GIẢM SỐC / KHAI TRƯƠNG / SẢN PHẨM' },
  subtitle: { label: 'Tiêu đề phụ / Nhãn trên', placeholder: 'VD: CHỈ CÒN / BÁN CHẠY / SIÊU ƯU ĐÃI' },
  programName: { label: 'Tên chương trình', placeholder: 'VD: GIỜ VÀNG GIÁ SỐC' },
  productName: { label: 'Tên sản phẩm', placeholder: 'VD: SMART TIVI SAMSUNG 4K 55 INCH' },
  oldPrice: { label: 'Giá cũ (gạch ngang)', placeholder: 'VD: 12.990.000đ hoặc 350K' },
  newPrice: { label: 'Giá bán mới nổi bật', placeholder: 'VD: 8.990.000đ hoặc 199 hoặc 5,99' },
  priceSuffix: { label: 'Đơn vị giá (K / TRIỆU)', placeholder: 'VD: K hoặc TRIỆU' },
  discountPercent: { label: 'Phần trăm giảm giá', placeholder: 'VD: -40% hoặc 50%' },
  badgeText: { label: 'Nội dung nhấn mạnh / Ưu đãi', placeholder: 'VD: 50% / 0% / 500.000Đ / ĐỒNG GIÁ 99K' },
  description: { label: 'Nội dung chi tiết chương trình', placeholder: 'Nhập mô tả ngắn gọn, dễ đọc...', multiline: true },
  startTime: { label: 'Giờ bắt đầu', placeholder: '08:00', type: 'time' },
  endTime: { label: 'Giờ kết thúc', placeholder: '10:00', type: 'time' },
  applyDate: { label: 'Ngày áp dụng / Tổ chức', placeholder: 'VD: THỨ 7 & CN • 06-07/12' },
  validityPeriod: { label: 'Thời gian áp dụng', placeholder: 'VD: ÁP DỤNG: 01/12 - 15/12' },
};

export const EditorInspector: React.FC<EditorInspectorProps> = ({
  template,
  content,
  style,
  brand,
  printSettings,
  layout,
  onChangeContent,
  onChangeStyle,
  onChangePrint,
  onOpenBrandModal,
  onSavePersonalTemplate,
  onDuplicateCurrent,
  onDeleteCurrent,
  onResetDefault,
  onExportConfigJson,
  onImportConfigJson,
}) => {
  const [activeSection, setActiveSection] = useState<'content' | 'style' | 'print'>('content');
  const [showSaveBox, setShowSaveBox] = useState(false);
  const [saveName, setSaveName] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  const hasField = (key: StickerFieldKey) => template.supportedFields.includes(key);
  const isCircle = template.shape === 'circle';
  const aspectRatio = template.viewBoxWidth / Math.max(1, template.viewBoxHeight);

  const handleAutoDiscount = () => {
    const pct = calculateDiscountPercent(content.oldPrice, content.newPrice);
    if (pct) {
      onChangeContent({ discountPercent: pct });
    }
  };

  const handleFormatPriceField = (field: 'oldPrice' | 'newPrice') => {
    const raw = content[field] || '';
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 4) {
      onChangeContent({ [field]: `${formatDotNumber(digits)}đ` });
    }
  };

  const handleSaveSubmit = (overwriteCurrent: boolean) => {
    const trimmed = saveName.trim() || `${template.name} (Bản lưu)`;
    onSavePersonalTemplate(trimmed, overwriteCurrent);
    setShowSaveBox(false);
    setSaveName('');
  };

  const handleManualWidthChange = (nextW: number) => {
    const safeW = Math.max(15, Math.min(400, nextW));
    if (printSettings.lockAspectRatio || isCircle) {
      onChangePrint({
        sizeMode: 'manual',
        manualWidthMm: safeW,
        manualHeightMm: Math.round((safeW / aspectRatio) * 10) / 10,
      });
    } else {
      onChangePrint({ sizeMode: 'manual', manualWidthMm: safeW });
    }
  };

  const handleManualHeightChange = (nextH: number) => {
    const safeH = Math.max(15, Math.min(400, nextH));
    if (printSettings.lockAspectRatio || isCircle) {
      onChangePrint({
        sizeMode: 'manual',
        manualHeightMm: safeH,
        manualWidthMm: Math.round(safeH * aspectRatio * 10) / 10,
      });
    } else {
      onChangePrint({ sizeMode: 'manual', manualHeightMm: safeH });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden lg:h-[calc(100vh-230px)] lg:min-h-[600px]">
      {/* Inspector 3-Tab Switcher */}
      <div className="p-[8px] border-b border-slate-200/80 bg-slate-50/80 grid grid-cols-3 gap-[6px] shrink-0">
        {(
          [
            { id: 'content', label: 'Nội Dung', icon: Type },
            { id: 'style', label: 'Màu & Logo', icon: Palette },
            { id: 'print', label: 'Hệ Thống In', icon: Printer },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`py-[8px] px-[8px] rounded-[11px] text-[11.5px] font-black flex items-center justify-center gap-[5px] transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="p-[14px] overflow-y-auto sidebar-custom-scroll flex-1 space-y-[14px]">
        {/* ================= TAB 1: CONTEXTUAL CONTENT FIELDS ================= */}
        {activeSection === 'content' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Thông số mẫu đang chọn
              </span>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                {template.supportedFields.length} trường dữ liệu
              </span>
            </div>

            {/* Render ONLY fields supported by active template */}
            {template.supportedFields.map((fieldKey) => {
              // Group startTime + endTime side by side
              if (fieldKey === 'endTime' && hasField('startTime')) return null;

              if (fieldKey === 'startTime' && hasField('endTime')) {
                return (
                  <div key="time-range" className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-600 uppercase">
                        {FIELD_LABELS.startTime.label}
                      </label>
                      <input
                        type="time"
                        value={content.startTime}
                        onChange={(e) => onChangeContent({ startTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-600 uppercase">
                        {FIELD_LABELS.endTime.label}
                      </label>
                      <input
                        type="time"
                        value={content.endTime}
                        onChange={(e) => onChangeContent({ endTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                      />
                    </div>
                  </div>
                );
              }

              const meta = FIELD_LABELS[fieldKey];
              const isPriceField = fieldKey === 'oldPrice' || fieldKey === 'newPrice';
              const isPercentField = fieldKey === 'discountPercent';

              return (
                <div key={fieldKey} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-extrabold text-slate-600 uppercase">
                      {meta.label}
                    </label>
                    {isPriceField && (
                      <button
                        type="button"
                        onClick={() => handleFormatPriceField(fieldKey)}
                        className="text-[10px] font-extrabold text-blue-600 hover:underline cursor-pointer"
                        title="Tự động thêm dấu chấm ngăn cách hàng nghìn + đ"
                      >
                        Định dạng VNĐ
                      </button>
                    )}
                    {isPercentField && hasField('oldPrice') && hasField('newPrice') && (
                      <button
                        type="button"
                        onClick={handleAutoDiscount}
                        className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded-md cursor-pointer"
                      >
                        <Calculator size={10} />
                        Tính % tự động
                      </button>
                    )}
                  </div>

                  {meta.multiline ? (
                    <textarea
                      rows={3}
                      value={content[fieldKey]}
                      onChange={(e) => onChangeContent({ [fieldKey]: e.target.value })}
                      placeholder={meta.placeholder}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
                    />
                  ) : (
                    <input
                      type={meta.type || 'text'}
                      value={content[fieldKey]}
                      onChange={(e) => onChangeContent({ [fieldKey]: e.target.value })}
                      placeholder={meta.placeholder}
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                        fieldKey === 'newPrice' ? 'text-rose-700 font-black' : ''
                      }`}
                    />
                  )}
                </div>
              );
            })}

            {/* Quick size shortcut for Group 5 (Best Seller) right on Content tab for convenience */}
            {isCircle && (
              <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-600">
                    Đường kính tem tròn (mm)
                  </span>
                  <span className="text-[11.5px] font-black text-blue-700">
                    Ø {layout.stickerWidthMm} mm
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[60, 75, 91, 120, 150].map((diam) => (
                    <button
                      key={diam}
                      type="button"
                      onClick={() => handleManualWidthChange(diam)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                        Math.round(layout.stickerWidthMm) === diam
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Ø{diam}mm
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onChangePrint({ sizeMode: 'auto' })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                      printSettings.sizeMode === 'auto'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    Tự động tối đa
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: STYLE, TYPOGRAPHY & BRANDING ================= */}
        {activeSection === 'style' && (
          <div className="space-y-4">
            {/* Brand Identity Card */}
            {template.supportsLogo && (
              <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Store size={15} className="text-blue-700 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-black text-slate-900 truncate">
                        {brand.brandName}
                      </div>
                      <div className="text-[10.5px] font-semibold text-slate-500 truncate">
                        Siêu thị: {brand.storeName}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBrandModal}
                    className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    Đổi thương hiệu
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={style.showLogo}
                      onChange={(e) => onChangeStyle({ showLogo: e.target.checked })}
                      className="rounded accent-blue-600 w-3.5 h-3.5"
                    />
                    <span className="text-[11.5px] font-bold text-slate-700">Hiện Logo</span>
                  </label>
                  <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={style.showStoreName}
                      onChange={(e) => onChangeStyle({ showStoreName: e.target.checked })}
                      className="rounded accent-blue-600 w-3.5 h-3.5"
                    />
                    <span className="text-[11.5px] font-bold text-slate-700">Hiện Tên ST</span>
                  </label>
                </div>
              </div>
            )}

            {/* Color Theme Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Bảng màu nhanh
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={style.monochromePrint}
                    onChange={(e) => onChangeStyle({ monochromePrint: e.target.checked })}
                    className="rounded accent-slate-900 w-3.5 h-3.5"
                  />
                  <span className="text-[11px] font-extrabold text-slate-700">Chế độ in Laser Đen/Trắng</span>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_THEME_PRESETS.map((theme) => {
                  const isActive =
                    style.monochromePrint === theme.monochromePrint &&
                    style.primaryColor.toLowerCase() === theme.primaryColor.toLowerCase() &&
                    style.backgroundColor.toLowerCase() === theme.backgroundColor.toLowerCase();
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() =>
                        onChangeStyle({
                          primaryColor: theme.primaryColor,
                          secondaryColor: theme.secondaryColor,
                          backgroundColor: theme.backgroundColor,
                          textColor: theme.textColor,
                          accentTextColor: theme.accentTextColor,
                          monochromePrint: theme.monochromePrint,
                        })
                      }
                      className={`px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex -space-x-[4px] shrink-0">
                        <span
                          className="w-[16px] h-[16px] rounded-full border border-slate-300"
                          style={{ backgroundColor: theme.primaryColor }}
                        />
                        <span
                          className="w-[16px] h-[16px] rounded-full border border-slate-300"
                          style={{ backgroundColor: theme.secondaryColor }}
                        />
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-800 truncate">{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Color Pickers (when not forced monochrome) */}
            {!style.monochromePrint && (
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'primaryColor', label: 'Màu khung' },
                    { key: 'secondaryColor', label: 'Màu nhấn' },
                    { key: 'backgroundColor', label: 'Màu nền' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase text-slate-500">{item.label}</label>
                    <label className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                      <input
                        type="color"
                        value={style[item.key]}
                        onChange={(e) => onChangeStyle({ [item.key]: e.target.value })}
                        className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono font-bold text-slate-700 truncate">
                        {style[item.key]}
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            )}

            {/* Font Family */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Font chữ Tiếng Việt (Không vỡ dấu)
              </label>
              <select
                value={style.fontFamily}
                onChange={(e) => onChangeStyle({ fontFamily: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {STUDIO_FONT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.family}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size Scale Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Kích thước chữ
                </label>
                <span className="text-[11.5px] font-black text-blue-700">
                  {Math.round(style.fontScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.3}
                step={0.05}
                value={style.fontScale}
                onChange={(e) => onChangeStyle({ fontScale: parseFloat(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {/* Border Thickness Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Độ dày đường viền
                </label>
                <span className="text-[11.5px] font-black text-blue-700">
                  {Math.round(style.borderThickness * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={style.borderThickness}
                onChange={(e) => onChangeStyle({ borderThickness: parseFloat(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* ================= TAB 3: VECTOR PRINT LAYOUT ENGINE ================= */}
        {activeSection === 'print' && (
          <div className="space-y-4">
            {/* Paper Format */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Khổ giấy in
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(PAPER_FORMAT_SPECS) as Array<Exclude<PaperFormatId, 'custom'>>).map((key) => {
                  const spec = PAPER_FORMAT_SPECS[key];
                  const active = printSettings.paperFormat === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChangePrint({ paperFormat: key })}
                      className={`px-2.5 py-2 rounded-xl border text-[11.5px] font-extrabold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {spec.shortLabel}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onChangePrint({ paperFormat: 'custom' })}
                  className={`col-span-2 px-2.5 py-2 rounded-xl border text-[11.5px] font-extrabold transition-all cursor-pointer ${
                    printSettings.paperFormat === 'custom'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Kích thước tùy chỉnh (mm)
                </button>
              </div>

              {printSettings.paperFormat === 'custom' && (
                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-slate-500">Rộng giấy (mm)</label>
                    <input
                      type="number"
                      min={40}
                      max={594}
                      value={printSettings.customPaperWidthMm}
                      onChange={(e) => onChangePrint({ customPaperWidthMm: Number(e.target.value) || 210 })}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-black"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-slate-500">Cao giấy (mm)</label>
                    <input
                      type="number"
                      min={40}
                      max={841}
                      value={printSettings.customPaperHeightMm}
                      onChange={(e) => onChangePrint({ customPaperHeightMm: Number(e.target.value) || 297 })}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-black"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Print Mode: 1 tem vs Multi-tem */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Chế độ dàn trang
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangePrint({ mode: 'single', cols: 1, rows: 1, quantity: 1 })}
                  className={`py-2 px-3 rounded-xl border text-[11.5px] font-black cursor-pointer ${
                    printSettings.mode === 'single'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  In 1 tem / trang
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangePrint({
                      mode: 'grid',
                      cols: Math.max(1, printSettings.cols === 1 && printSettings.rows === 1 ? 2 : printSettings.cols),
                      rows: Math.max(1, printSettings.cols === 1 && printSettings.rows === 1 ? 3 : printSettings.rows),
                      quantity: Math.max(2, printSettings.quantity === 1 ? 6 : printSettings.quantity),
                    })
                  }
                  className={`py-2 px-3 rounded-xl border text-[11.5px] font-black cursor-pointer ${
                    printSettings.mode === 'grid'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  In nhiều tem / trang
                </button>
              </div>

              {/* Quick Grid Presets */}
              <div className="flex flex-wrap gap-1 pt-1">
                {QUICK_GRID_PRESETS.map((preset) => {
                  const active =
                    printSettings.mode === preset.mode &&
                    layout.effectiveCols === preset.cols &&
                    layout.effectiveRows === preset.rows;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onChangePrint({
                          mode: preset.mode,
                          cols: preset.cols,
                          rows: preset.rows,
                          quantity: preset.quantity,
                        })
                      }
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-extrabold border cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cols, Rows & Total Quantity */}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold text-slate-500 uppercase">Số cột</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  disabled={printSettings.mode === 'single'}
                  value={layout.effectiveCols}
                  onChange={(e) => onChangePrint({ mode: 'grid', cols: Math.max(1, Math.min(10, Number(e.target.value) || 1)) })}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-black text-center disabled:opacity-50"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold text-slate-500 uppercase">Số hàng</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  disabled={printSettings.mode === 'single'}
                  value={layout.effectiveRows}
                  onChange={(e) => onChangePrint({ mode: 'grid', rows: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-black text-center disabled:opacity-50"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold text-blue-700 uppercase">Tổng số tem</label>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={printSettings.quantity}
                  onChange={(e) => onChangePrint({ quantity: Math.max(1, Math.min(300, Number(e.target.value) || 1)) })}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-blue-50/70 border border-blue-300 text-[13px] font-black text-center text-blue-900"
                />
              </div>
            </div>

            {/* Sticker Size: Auto-Max vs Manual mm */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase text-slate-700">
                  {isCircle ? 'Đường kính tem' : 'Kích thước tem (mm)'}
                </span>
                <div className="flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onChangePrint({ sizeMode: 'auto' })}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold cursor-pointer ${
                      printSettings.sizeMode === 'auto' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Tự động tối đa
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangePrint({
                        sizeMode: 'manual',
                        manualWidthMm: layout.stickerWidthMm,
                        manualHeightMm: layout.stickerHeightMm,
                      })
                    }
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold cursor-pointer ${
                      printSettings.sizeMode === 'manual' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Tùy chỉnh mm
                  </button>
                </div>
              </div>

              {printSettings.sizeMode === 'auto' ? (
                <div className="text-[11.5px] font-bold text-slate-600 flex items-center justify-between bg-white px-2.5 py-2 rounded-xl border border-slate-200">
                  <span>Tự tính tối đa vừa khổ giấy:</span>
                  <strong className="text-blue-700">
                    {isCircle ? `Ø ${layout.maxFitWidthMm} mm` : `${layout.maxFitWidthMm} × ${layout.maxFitHeightMm} mm`}
                  </strong>
                </div>
              ) : isCircle ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                    <span>Đường kính (mm) — tối đa ô: {layout.maxFitWidthMm}mm</span>
                    <strong className="text-blue-700">Ø {printSettings.manualWidthMm}mm</strong>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={Math.max(180, Math.round(layout.maxFitWidthMm))}
                    step={1}
                    value={printSettings.manualWidthMm}
                    onChange={(e) => handleManualWidthChange(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Rộng (mm)</label>
                    <input
                      type="number"
                      min={15}
                      max={400}
                      step={0.5}
                      value={printSettings.manualWidthMm}
                      onChange={(e) => handleManualWidthChange(Number(e.target.value) || 80)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[12.5px] font-black"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangePrint({ lockAspectRatio: !printSettings.lockAspectRatio })}
                    className={`p-2 rounded-xl border mb-0.5 cursor-pointer ${
                      printSettings.lockAspectRatio
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                    title={printSettings.lockAspectRatio ? 'Đang khóa tỷ lệ 1:1' : 'Đã mở khóa tỷ lệ'}
                  >
                    {printSettings.lockAspectRatio ? <Lock size={13} /> : <Unlock size={13} />}
                  </button>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Cao (mm)</label>
                    <input
                      type="number"
                      min={15}
                      max={400}
                      step={0.5}
                      value={printSettings.manualHeightMm}
                      onChange={(e) => handleManualHeightChange(Number(e.target.value) || 80)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[12.5px] font-black"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Gap & Margins */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10.5px] font-extrabold text-slate-500 uppercase">Khoảng cách (mm)</label>
                  <span className="text-[11px] font-black text-slate-800">{printSettings.gapMm}mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  disabled={printSettings.mode === 'single'}
                  value={printSettings.gapMm}
                  onChange={(e) => onChangePrint({ gapMm: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer disabled:opacity-40"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10.5px] font-extrabold text-slate-500 uppercase">Lề giấy (mm)</label>
                  <span className="text-[11px] font-black text-slate-800">{printSettings.marginTopMm}mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={printSettings.marginTopMm}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    onChangePrint({
                      uniformMargin: true,
                      marginTopMm: m,
                      marginRightMm: m,
                      marginBottomMm: m,
                      marginLeftMm: m,
                    });
                  }}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Cut lines option */}
            <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-[11.5px] font-bold text-slate-700">Hiển thị đường nét đứt cắt tem</span>
              <input
                type="checkbox"
                checked={printSettings.showCutLines}
                onChange={(e) => onChangePrint({ showCutLines: e.target.checked })}
                className="rounded accent-blue-600 w-4 h-4"
              />
            </label>
          </div>
        )}
      </div>

      {/* Bottom Template Management Footer */}
      <div className="p-[12px] border-t border-slate-200/80 bg-slate-50/90 space-y-[8px] shrink-0">
        {showSaveBox ? (
          <div className="space-y-2 bg-white p-2.5 rounded-xl border border-blue-200 shadow-xs">
            <input
              type="text"
              autoFocus
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={`VD: ${template.name} - Cà Mau`}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[12px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveSubmit(!template.isDefault);
              }}
            />
            <div className="flex items-center gap-1.5">
              {!template.isDefault && (
                <button
                  type="button"
                  onClick={() => handleSaveSubmit(true)}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1"
                >
                  <Check size={12} /> Cập nhật mẫu này
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveSubmit(false)}
                className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1"
              >
                <Sparkles size={12} /> Lưu bản mới
              </button>
              <button
                type="button"
                onClick={() => setShowSaveBox(false)}
                className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSaveName(template.isDefault ? `${template.name} (Của tôi)` : template.name);
                setShowSaveBox(true);
              }}
              className="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-black flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Save size={13} />
              <span>Lưu Mẫu Cá Nhân</span>
            </button>
            <button
              type="button"
              onClick={onDuplicateCurrent}
              className="py-2 px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Copy size={13} />
              <span>Nhân Bản Mẫu</span>
            </button>
          </div>
        )}

        {/* Secondary Management Row */}
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onResetDefault}
            className="flex-1 py-1.5 px-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
            title="Khôi phục toàn bộ nội dung, màu sắc và cấu hình in về mặc định"
          >
            <RotateCcw size={12} />
            <span>Khôi phục mặc định</span>
          </button>

          <button
            type="button"
            onClick={onExportConfigJson}
            className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 cursor-pointer"
            title="Lưu file cấu hình mẫu (.json)"
          >
            <Download size={13} />
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportConfigJson(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 cursor-pointer"
            title="Nhập file cấu hình mẫu (.json)"
          >
            <Upload size={13} />
          </button>

          {!template.isDefault && (
            <button
              type="button"
              onClick={onDeleteCurrent}
              className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 cursor-pointer transition-colors"
              title="Xóa mẫu cá nhân này"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
