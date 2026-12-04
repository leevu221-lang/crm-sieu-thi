import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  FileStack,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  RotateCcw,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { DmAdminSection } from '../../types';

interface AdminLayoutProps {
  activeSection: DmAdminSection;
  children: React.ReactNode;
}

interface AdminNavItem {
  id: DmAdminSection;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: 'overview',
    label: 'Tổng quan',
    shortDesc: 'Thống kê & hoạt động',
    icon: LayoutDashboard,
  },
  {
    id: 'groups',
    label: 'Nhóm danh mục',
    shortDesc: 'Quản lý 2+ nhóm chính',
    icon: FolderKanban,
  },
  {
    id: 'categories',
    label: 'Quản lý Card',
    shortDesc: '8 Card & màu sắc trang chủ',
    icon: LayoutGrid,
  },
  {
    id: 'resources',
    label: 'Tài liệu & Tool',
    shortDesc: 'Nội dung trong từng danh mục',
    icon: FileStack,
  },
  {
    id: 'inbox',
    label: 'Hộp thư TNB (48h)',
    shortDesc: 'Tiếp nhận & giải đáp NV',
    icon: Inbox,
  },
  {
    id: 'settings',
    label: 'Cài đặt giao diện',
    shortDesc: 'Header, Footer & dữ liệu mẫu',
    icon: Settings,
  },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ activeSection, children }) => {
  const { db, adminUser, goAdmin, goHome, logoutAdminMock, resetMockData } = useDmPortal();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const pendingInboxCount = db.tickets.filter((t) => t.status !== 'resolved').length;
  const activeMeta = ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) || ADMIN_NAV_ITEMS[0];

  const handleSelectNav = (section: DmAdminSection) => {
    goAdmin(section);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer = false) => {
    const collapsed = !isMobileDrawer && sidebarCollapsed;

    return (
      <div className="flex flex-col h-full bg-[#0F172A] text-slate-100 select-none">
        {/* Sidebar Header */}
        <div
          className={`h-16 border-b border-slate-800 flex items-center justify-between px-4 shrink-0 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#C62828] text-white flex items-center justify-center font-black text-[12px] shrink-0">
                  TNB
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-black text-white truncate leading-tight">
                    AdminTNB CMS
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-400 truncate">
                    DM Tây Nam Bộ
                  </div>
                </div>
              </div>
            </div>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Đóng menu"
            >
              <X size={19} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
              aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            >
              {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            </button>
          )}
        </div>

        {/* Phase 1 Isolation Status Pill */}
        {!collapsed && (
          <div className="px-3.5 pt-3.5 pb-1">
            <div className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center gap-2">
              <Database size={14} className="text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10.5px] font-black uppercase tracking-wider text-amber-200 leading-tight">
                  UI Sandbox · GĐ 1
                </div>
                <div className="text-[10px] text-amber-300/85 truncate">
                  Dữ liệu mẫu cục bộ · Chưa ghi Firebase
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 dm-tnb-scroll" aria-label="Menu quản trị">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                  collapsed ? 'justify-center px-2' : ''
                } ${
                  active
                    ? 'bg-[#C62828] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && (
                  <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold leading-tight truncate">{item.label}</div>
                      <div
                        className={`text-[10.5px] truncate mt-0.5 ${
                          active ? 'text-red-100' : 'text-slate-400'
                        }`}
                      >
                        {item.shortDesc}
                      </div>
                    </div>
                    {item.id === 'inbox' && pendingInboxCount > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10.5px] font-black shrink-0 ${
                          active ? 'bg-white text-[#C62828]' : 'bg-orange-500 text-white'
                        }`}
                      >
                        {pendingInboxCount}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-2.5 border-t border-slate-800 space-y-1 shrink-0">
          <button
            type="button"
            onClick={goHome}
            title="Xem trang User"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-bold text-slate-200 bg-slate-800/70 hover:bg-slate-800 transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <ExternalLink size={16} className="shrink-0 text-sky-400" />
            {!collapsed && <span>Xem trang User</span>}
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            title="Khôi phục dữ liệu mẫu"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-semibold text-slate-300 hover:text-amber-300 hover:bg-slate-800/60 transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <RotateCcw size={15} className="shrink-0" />
            {!collapsed && <span>Khôi phục mẫu</span>}
          </button>

          <button
            type="button"
            onClick={logoutAdminMock}
            title="Đăng xuất"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-semibold text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut size={15} className="shrink-0" />
            {!collapsed && <span>Đăng xuất</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="Mở menu quản trị"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-[16px] sm:text-[18px] font-black text-slate-900 truncate leading-tight">
                {activeMeta.label}
              </h1>
              <p className="text-[11.5px] text-slate-500 truncate hidden sm:block">
                {activeMeta.shortDesc} · DM Tây Nam Bộ (AdminTNB.com)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={goHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 transition-colors cursor-pointer"
            >
              <ExternalLink size={14} className="text-[#C62828]" />
              <span className="hidden sm:inline">Xem trang User</span>
              <span className="sm:hidden">User</span>
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[12px] font-black shrink-0">
                <ShieldCheck size={16} className="text-emerald-400" />
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-[12.5px] font-extrabold text-slate-900">
                  {adminUser?.fullName || 'Admin Tây Nam Bộ'}
                </div>
                <div className="text-[11px] text-slate-500">{adminUser?.email || 'admin@admintnb.com'}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1380px] w-full mx-auto">{children}</main>
      </div>

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <RotateCcw size={22} />
            </div>
            <h3 className="text-[17px] font-black text-slate-900">Khôi phục dữ liệu mẫu mặc định?</h3>
            <p className="text-[13.5px] text-slate-600 mt-1.5 leading-relaxed">
              Thao tác này sẽ đưa toàn bộ Nhóm danh mục, 8 Card mặc định, Tài liệu mẫu và Hộp thư TNB về trạng thái ban đầu của Giai đoạn 1.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl text-[13px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMockData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl text-[13px] font-bold text-white bg-amber-600 hover:bg-amber-700 cursor-pointer"
              >
                Khôi phục ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
