import React from 'react';
import { Lock, Search, ShieldCheck, X } from 'lucide-react';
import { useDmPortal } from '../context/DmPortalContext';

interface UserPortalHeaderProps {
  searchOpen?: boolean;
  onToggleSearch?: () => void;
  showSearchButton?: boolean;
}

export const UserPortalHeader: React.FC<UserPortalHeaderProps> = ({
  searchOpen = false,
  onToggleSearch,
  showSearchButton = true,
}) => {
  const { db, adminUser, goHome, goAdminLogin, goAdmin } = useDmPortal();
  const { brandName, headerSubtitle, regionHighlight, showQuickSearch, showAnnouncementBanner, announcementBanner } =
    db.settings;

  return (
    <header className="w-full bg-white">
      {showAnnouncementBanner && announcementBanner.trim() && (
        <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-[12px] sm:text-[13px] font-medium text-amber-900">
          {announcementBanner}
        </div>
      )}

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
        <div className="flex items-center justify-between gap-3 pb-3 sm:pb-3.5 border-b border-[#1E293B]">
          {/* Brand Title matching exact mockup */}
          <button
            type="button"
            onClick={goHome}
            className="text-left focus:outline-none group cursor-pointer min-w-0"
          >
            <h1 className="text-[14px] sm:text-[16px] md:text-[17px] leading-snug tracking-[-0.01em] text-[#111827] flex flex-wrap items-baseline gap-x-1">
              <span className="font-extrabold text-[#111827] group-hover:text-[#B91C1C] transition-colors">
                {brandName}
              </span>
              <span className="font-normal text-[#1F2937]">– {headerSubtitle}</span>
              <span className="font-extrabold text-[#C62828]">{regionHighlight}</span>
            </h1>
          </button>

          {/* Subtle right actions (non-intrusive to keep faithful white mockup aesthetic) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {showSearchButton && showQuickSearch && onToggleSearch && (
              <button
                type="button"
                onClick={onToggleSearch}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                  searchOpen
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Tìm nhanh danh mục và tài liệu"
                aria-label="Tìm nhanh"
              >
                {searchOpen ? <X size={15} /> : <Search size={15} />}
                <span className="hidden sm:inline">{searchOpen ? 'Đóng' : 'Tìm nhanh'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => (adminUser ? goAdmin('overview') : goAdminLogin())}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-semibold text-slate-600 hover:text-[#C62828] hover:bg-red-50 transition-colors cursor-pointer"
              title={adminUser ? 'Vào trang Admin Dashboard' : 'Đăng nhập Quản trị AdminTNB'}
            >
              {adminUser ? <ShieldCheck size={15} className="text-emerald-600" /> : <Lock size={14} />}
              <span className="hidden sm:inline">{adminUser ? 'Admin CMS' : 'Quản trị'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export const UserPortalFooter: React.FC = () => {
  const { db, adminUser, goAdmin, goAdminLogin } = useDmPortal();

  return (
    <footer className="w-full bg-white mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8">
        <div className="border-t border-[#1E293B] pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <p className="text-[13px] sm:text-[13.5px] font-extrabold text-[#111827] tracking-[-0.01em]">
            {db.settings.footerCopyright}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Giai đoạn 1 · Dữ liệu mẫu cục bộ
            </span>
            <button
              type="button"
              onClick={() => (adminUser ? goAdmin('overview') : goAdminLogin())}
              className="font-semibold text-slate-600 hover:text-[#C62828] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Lock size={12} />
              <span>{adminUser ? 'Mở Admin Dashboard' : 'Đăng nhập Quản trị'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
