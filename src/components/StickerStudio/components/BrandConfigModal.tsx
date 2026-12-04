import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Store, Upload, Trash2, Check, Sparkles } from 'lucide-react';
import { BrandConfig, BrandPresetId } from '../types';
import { BRAND_PRESETS } from '../constants/brandPresets';

interface BrandConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  brand: BrandConfig;
  onChange: (next: BrandConfig) => void;
}

export const BrandConfigModal: React.FC<BrandConfigModalProps> = ({
  isOpen,
  onClose,
  brand,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleSelectPreset = (presetId: BrandPresetId) => {
    const preset = BRAND_PRESETS[presetId];
    onChange({
      ...brand,
      preset: presetId,
      brandName: preset.brandName,
      tagline: preset.tagline,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
    });
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      alert('File logo tối đa 1.5MB để đảm bảo hiệu năng in nhanh và lưu trình duyệt.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...brand, customLogoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 print:hidden"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[20px] max-w-[580px] w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#003DA5] via-blue-700 to-indigo-700 px-[20px] py-[16px] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-[12px]">
            <div className="w-[40px] h-[40px] rounded-[14px] bg-[#FFD400] text-[#003DA5] flex items-center justify-center shadow-md shrink-0">
              <Store size={20} />
            </div>
            <div>
              <h3 className="text-[16px] font-black uppercase tracking-tight">
                Cấu Hình Nhận Diện Thương Hiệu
              </h3>
              <p className="text-[11.5px] text-blue-100 font-medium">
                Áp dụng động lên mọi mẫu SVG — Không cố định cứng trong tem
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-[34px] h-[34px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {/* Content */}
        <div className="p-[20px] overflow-y-auto space-y-[18px] text-slate-800">
          {/* Brand Presets */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Chọn hệ thống thương hiệu
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'dmx', label: 'Điện Máy Xanh', badge: 'Xanh • Vàng', bg: '#003DA5', accent: '#FFD400' },
                  { id: 'tgdd', label: 'Thế Giới Di Động', badge: 'Đen • Vàng', bg: '#111111', accent: '#FFD400' },
                  { id: 'custom', label: 'Tùy Chỉnh', badge: 'Riêng siêu thị', bg: '#334155', accent: '#38BDF8' },
                ] as const
              ).map((item) => {
                const active = brand.preset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPreset(item.id)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer relative ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-[6px] mb-[6px]">
                      <span
                        className="w-[16px] h-[16px] rounded-full inline-block border border-black/10"
                        style={{ backgroundColor: item.bg }}
                      />
                      <span
                        className="w-[16px] h-[16px] rounded-full inline-block border border-black/10"
                        style={{ backgroundColor: item.accent }}
                      />
                      {active && <Check size={14} className="ml-auto text-blue-600" />}
                    </div>
                    <div className="text-[12.5px] font-black text-slate-900 leading-tight">{item.label}</div>
                    <div className="text-[10.5px] font-semibold text-slate-500 mt-0.5">{item.badge}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Name & Store Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Tên thương hiệu hiển thị
              </label>
              <input
                type="text"
                value={brand.brandName}
                onChange={(e) => onChange({ ...brand, brandName: e.target.value })}
                placeholder="VD: ĐIỆN MÁY XANH"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Tên siêu thị / Cửa hàng
              </label>
              <input
                type="text"
                value={brand.storeName}
                onChange={(e) => onChange({ ...brand, storeName: e.target.value })}
                placeholder="VD: ĐMX CÀ MAU / ĐML BLI HBI"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Brand Colors */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Màu thương hiệu chính
              </label>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
                <input
                  type="color"
                  value={brand.primaryColor}
                  onChange={(e) => onChange({ ...brand, primaryColor: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={brand.primaryColor}
                  onChange={(e) => onChange({ ...brand, primaryColor: e.target.value })}
                  className="flex-1 bg-transparent text-[12.5px] font-mono font-bold text-slate-700 focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Màu nhấn thương hiệu
              </label>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
                <input
                  type="color"
                  value={brand.secondaryColor}
                  onChange={(e) => onChange({ ...brand, secondaryColor: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={brand.secondaryColor}
                  onChange={(e) => onChange({ ...brand, secondaryColor: e.target.value })}
                  className="flex-1 bg-transparent text-[12.5px] font-mono font-bold text-slate-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Custom Logo Upload */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Logo siêu thị (Tùy chọn — mặc định dùng biểu tượng Vector sắc nét)
            </label>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {brand.customLogoDataUrl ? (
                  <img
                    src={brand.customLogoDataUrl}
                    alt="Custom Logo"
                    className="w-[46px] h-[46px] rounded-[12px] object-contain bg-white border border-slate-200 p-[4px] shrink-0"
                  />
                ) : (
                  <div className="w-[46px] h-[46px] rounded-[12px] bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Sparkles size={20} />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[12.5px] font-black text-slate-800 truncate">
                    {brand.customLogoDataUrl ? 'Đang dùng logo tải lên' : 'Đang dùng logo Vector hệ thống'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Hỗ trợ PNG nền trong suốt, SVG hoặc JPG (tối đa 1.5MB)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/svg+xml,image/jpeg,image/webp"
                  onChange={handleUploadLogo}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11.5px] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload size={14} />
                  <span>Tải logo</span>
                </button>
                {brand.customLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...brand, customLogoDataUrl: null })}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                    title="Quay lại logo vector mặc định"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-[20px] py-[14px] bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-[8px] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-[20px] py-[10px] rounded-[12px] bg-blue-600 hover:bg-blue-700 text-white text-[12.5px] font-black uppercase tracking-wide shadow-sm cursor-pointer"
          >
            Lưu & Áp Dụng
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
