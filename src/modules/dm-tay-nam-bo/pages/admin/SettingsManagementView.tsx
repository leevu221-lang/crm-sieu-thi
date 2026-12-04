import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  RotateCcw,
  Save,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { PHASE1_MOCK_STORAGE_KEY } from '../../data/mockPortalData';

export const SettingsManagementView: React.FC = () => {
  const { db, updateSettings, resetMockData, goHome } = useDmPortal();

  const [brandName, setBrandName] = useState(db.settings.brandName);
  const [headerSubtitle, setHeaderSubtitle] = useState(db.settings.headerSubtitle);
  const [regionHighlight, setRegionHighlight] = useState(db.settings.regionHighlight);
  const [footerCopyright, setFooterCopyright] = useState(db.settings.footerCopyright);
  const [showQuickSearch, setShowQuickSearch] = useState(db.settings.showQuickSearch);
  const [showGroupDivider, setShowGroupDivider] = useState(db.settings.showGroupDivider);
  const [desktopColumns, setDesktopColumns] = useState<4 | 3>(db.settings.desktopColumns);
  const [showAnnouncementBanner, setShowAnnouncementBanner] = useState(db.settings.showAnnouncementBanner);
  const [announcementBanner, setAnnouncementBanner] = useState(db.settings.announcementBanner);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      brandName: brandName.trim() || 'AdminTNB.com',
      headerSubtitle: headerSubtitle.trim() || 'Trang Hỗ Trợ Công Việc Cho',
      regionHighlight: regionHighlight.trim() || 'Vùng Tây Nam Bộ',
      footerCopyright: footerCopyright.trim() || '© 2025 – Admin Tây Nam Bộ',
      showQuickSearch,
      showGroupDivider,
      desktopColumns,
      showAnnouncementBanner,
      announcementBanner: announcementBanner.trim(),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Main Settings Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Sliders size={18} className="text-[#C62828]" />
          <div>
            <h2 className="text-[16px] font-black text-slate-900">
              Cấu Hình Giao Diện Trang User (AdminTNB.com)
            </h2>
            <p className="text-[12px] text-slate-500">
              Tùy chỉnh tiêu đề đầu trang, chân trang và bố cục hiển thị 8 Card mặc định
            </p>
          </div>
        </div>

        {/* Live Header Preview */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Xem trước thanh tiêu đề trang User
          </div>
          <div className="bg-white px-4 py-3 rounded-lg border border-slate-200">
            <div className="pb-2 border-b border-[#1E293B] text-[14px] sm:text-[15px] flex flex-wrap gap-x-1">
              <span className="font-extrabold text-[#111827]">{brandName || 'AdminTNB.com'}</span>
              <span className="font-normal text-[#1F2937]">– {headerSubtitle || 'Trang Hỗ Trợ Công Việc Cho'}</span>
              <span className="font-extrabold text-[#C62828]">{regionHighlight || 'Vùng Tây Nam Bộ'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Tên thương hiệu</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Dòng mô tả tiêu đề</label>
            <input
              type="text"
              value={headerSubtitle}
              onChange={(e) => setHeaderSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Cụm từ nhấn màu đỏ</label>
            <input
              type="text"
              value={regionHighlight}
              onChange={(e) => setRegionHighlight(e.target.value)}
              className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Bản quyền chân trang</label>
            <input
              type="text"
              value={footerCopyright}
              onChange={(e) => setFooterCopyright(e.target.value)}
              className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">
              Số cột Card trên màn hình Desktop
            </label>
            <select
              value={desktopColumns}
              onChange={(e) => setDesktopColumns(Number(e.target.value) as 4 | 3)}
              className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl bg-white"
            >
              <option value={4}>4 cột chuẩn theo hình ảnh mẫu (Khuyên dùng)</option>
              <option value={3}>3 cột rộng</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showQuickSearch}
              onChange={(e) => setShowQuickSearch(e.target.checked)}
              className="w-4 h-4 accent-[#0F172A] cursor-pointer"
            />
            <span>Hiển thị nút "Tìm nhanh" trên thanh tiêu đề trang User</span>
          </label>

          <label className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showGroupDivider}
              onChange={(e) => setShowGroupDivider(e.target.checked)}
              className="w-4 h-4 accent-[#0F172A] cursor-pointer"
            />
            <span>Hiển thị đường kẻ chấm ngang phân tách Nhóm 1 & Nhóm 2 (theo mẫu)</span>
          </label>

          <label className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showAnnouncementBanner}
              onChange={(e) => setShowAnnouncementBanner(e.target.checked)}
              className="w-4 h-4 accent-[#0F172A] cursor-pointer"
            />
            <span>Hiển thị dải thông báo nổi trên cùng trang User</span>
          </label>
        </div>

        {showAnnouncementBanner && (
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Nội dung dải thông báo</label>
            <input
              type="text"
              value={announcementBanner}
              onChange={(e) => setAnnouncementBanner(e.target.value)}
              className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
            />
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-bold text-slate-700 cursor-pointer"
          >
            <ExternalLink size={14} />
            <span>Xem kết quả trên Trang User</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[13px] font-bold cursor-pointer"
          >
            <Save size={15} />
            <span>Lưu cấu hình giao diện</span>
          </button>
        </div>
      </form>

      {/* Right Data Isolation Status Panel */}
      <div className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Database size={18} className="text-emerald-600" />
            <h3 className="text-[15px] font-black text-slate-900">Trạng Thái Tách Biệt Dữ Liệu</h3>
          </div>

          <div className="space-y-3 text-[12.5px]">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold text-emerald-900">An toàn Production 100%</div>
                <p className="text-[12px] text-emerald-800 mt-0.5">
                  Module DM Tây Nam Bộ không nhập (import) bất kỳ dịch vụ Firebase/Supabase nào trong Giai đoạn 1.
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-slate-600">
              <div className="flex justify-between gap-2">
                <span>Nguồn dữ liệu:</span>
                <span className="font-mono font-bold text-slate-900">{db.dataSourceTag}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Storage key cục bộ:</span>
                <span className="font-mono text-[11px] font-bold text-slate-700 truncate max-w-[170px]">
                  {PHASE1_MOCK_STORAGE_KEY}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Ghi Firebase:</span>
                <span className="font-extrabold text-emerald-700">ĐÃ TẮT (0 write)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12px] text-amber-900 flex items-start gap-2 mb-3">
              <ShieldAlert size={15} className="shrink-0 mt-0.5 text-amber-600" />
              <span>
                Muốn quay lại nguyên bản 2 nhóm & 8 Card mặc định sau khi thử nghiệm? Bấm khôi phục bên dưới.
              </span>
            </div>
            <button
              type="button"
              onClick={resetMockData}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-bold cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>Khôi phục dữ liệu mẫu mặc định</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
